import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { getAppInvitationEmailTemplate } from "@/lib/email-templates/invitation";
import { randomBytes } from "crypto";

export async function POST(req: Request) {
  const session = await getServerSession(authConfig);
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "OWNER")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { email } = await req.json();
  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return NextResponse.json({ error: "User with this email already exists" }, { status: 409 });
  }

  // Generate token and expiration
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  // Create invitation
  const invitation = await prisma.appInvitation.create({
    data: {
      email,
      inviterId: session.user.id,
      token,
      expiresAt,
    },
  });

  // Send invitation email
  const acceptUrl = `${process.env.NEXT_PUBLIC_APP_URL}/register?invite=${token}`;
  const html = getAppInvitationEmailTemplate(session.user.name || "An admin", acceptUrl);
  await sendEmail({
    to: email,
    subject: "You're invited to join Home Base",
    html,
  });

  return NextResponse.json(invitation);
}

export async function GET() {
  const session = await getServerSession(authConfig);
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "OWNER")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const invitations = await prisma.appInvitation.findMany({
    orderBy: { createdAt: "desc" },
    include: { inviter: { select: { id: true, name: true, email: true } } },
  });
  return NextResponse.json(invitations);
} 