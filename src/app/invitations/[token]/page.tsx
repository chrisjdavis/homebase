import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface InvitationPageProps {
  params: Promise<{
    token: string;
  }>;
}

export default async function InvitationPage({ params }: InvitationPageProps) {
  const session = await getServerSession(authOptions);
  const { token } = await params;

  // Get invitation details
  const invitation = await prisma.teamInvitation.findUnique({
    where: { token },
    include: {
      project: true,
      inviter: true,
    },
  });

  if (!invitation) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Invitation Not Found</h1>
          <p className="mt-2 text-gray-600">
            This invitation link is invalid or has expired.
          </p>
        </div>
      </div>
    );
  }

  if (invitation.status !== "PENDING") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Invalid Invitation</h1>
          <p className="mt-2 text-gray-600">
            This invitation has already been {invitation.status.toLowerCase()}.
          </p>
        </div>
      </div>
    );
  }

  if (invitation.expiresAt < new Date()) {
    await prisma.teamInvitation.update({
      where: { id: invitation.id },
      data: { status: "EXPIRED" },
    });
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Invitation Expired</h1>
          <p className="mt-2 text-gray-600">
            This invitation has expired. Please ask the project owner for a new
            invitation.
          </p>
        </div>
      </div>
    );
  }

  // If user is not logged in, redirect to login
  if (!session?.user) {
    redirect(`/auth/signin?callbackUrl=/invitations/${token}`);
  }

  // If email doesn't match, show error
  if (invitation.email !== session.user.email) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Unauthorized</h1>
          <p className="mt-2 text-gray-600">
            This invitation was sent to a different email address.
          </p>
        </div>
      </div>
    );
  }

  // Accept invitation
  await prisma.project.update({
    where: { id: invitation.projectId },
    data: {
      members: {
        create: {
          userId: session.user.id,
          role: "MEMBER",
          status: "ACTIVE",
        },
      },
    },
  });

  await prisma.teamInvitation.update({
    where: { id: invitation.id },
    data: { status: "ACCEPTED" },
  });

  // Redirect to project
  redirect(`/projects/${invitation.projectId}`);
} 