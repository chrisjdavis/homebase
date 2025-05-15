import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ProjectService } from "@/lib/services/project.service";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { projectId } = await params;
    const body = await req.json();
    const project = await ProjectService.updateProject(
      projectId,
      body,
      session.user.id
    );

    return NextResponse.json(project);
  } catch (error) {
    console.error('PATCH /api/projects/[projectId]/settings error:', error);
    return NextResponse.json(
      { error: "Failed to update project" },
      { status: 500 }
    );
  }
} 