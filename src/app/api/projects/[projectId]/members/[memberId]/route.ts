import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ProjectMemberService } from "@/lib/services/project-member.service";
import { APIError } from "@/lib/errors";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ projectId: string; memberId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { memberId } = await params;
    const body = await req.json();
    const member = await ProjectMemberService.updateMember(
      memberId,
      body,
      session.user.id
    );

    return NextResponse.json(member);
  } catch (error) {
    console.error("Error updating member:", error);
    if (error instanceof APIError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { error: "Failed to update member" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ projectId: string; memberId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { memberId } = await params;
    await ProjectMemberService.removeMember(
      memberId,
      session.user.id
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error removing member:", error);
    if (error instanceof APIError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { error: "Failed to remove member" },
      { status: 500 }
    );
  }
} 