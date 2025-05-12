import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";
import { sendEmail } from "@/lib/email";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { email, role } = await req.json();
    const { projectId } = await params;

    // Check if user has permission to invite
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: { 
        owner: true, 
        members: {
          include: {
            user: true
          }
        } 
      },
    });

    if (!project) {
      return new NextResponse("Project not found", { status: 404 });
    }

    if (project.ownerId !== session.user.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Check if user is already a team member
    const existingMember = project.members.find(
      (member: import("@/types").ProjectMember) => member.user.email === email
    );
    if (existingMember) {
      return new NextResponse("User is already a team member", { status: 400 });
    }

    // Check for existing invitation
    const existingInvitation = await prisma.teamInvitation.findUnique({
      where: {
        email_projectId: {
          email,
          projectId,
        },
      },
    });

    if (existingInvitation) {
      return new NextResponse("Invitation already sent", { status: 400 });
    }

    // Create invitation
    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

    const invitation = await prisma.teamInvitation.create({
      data: {
        email,
        projectId,
        inviterId: session.user.id,
        role,
        token,
        expiresAt,
      },
    });

    // Send invitation email
    await sendEmail({
      to: email,
      subject: `You've been invited to join ${project.name}`,
      html: `
        <h1>Project Invitation</h1>
        <p>You've been invited to join the project "${project.name}" as a ${role}.</p>
        <p>Click the link below to accept the invitation:</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/invitations/${token}">Accept Invitation</a>
        <p>This invitation will expire in 7 days.</p>
      `,
    });

    return NextResponse.json(invitation);
  } catch (error) {
    console.error("[INVITATION_CREATE]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { projectId } = await params;

    // Check if user has permission to view invitations
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: { owner: true },
    });

    if (!project) {
      return new NextResponse("Project not found", { status: 404 });
    }

    if (project.ownerId !== session.user.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Get all invitations for the project
    const invitations = await prisma.teamInvitation.findMany({
      where: { projectId },
      include: { inviter: true },
    });

    return NextResponse.json(invitations);
  } catch (error) {
    console.error("[INVITATION_LIST]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
} 