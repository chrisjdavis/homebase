import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/auth.config";

export async function GET(
  request: Request,
  { params }: { params: { projectId: string } }
) {
  try {
    const project = await db.project.findUnique({
      where: { id: params.projectId },
      include: {
        owner: true,
        teamMembers: true,
        tasks: {
          include: {
            assignee: true,
            creator: true,
          },
        },
        issues: {
          include: {
            assignee: true,
            creator: true,
          },
        },
      },
    });

    if (!project) {
      return new NextResponse("Project not found", { status: 404 });
    }

    return NextResponse.json(project);
  } catch (error) {
    console.error("[PROJECT_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: { projectId: string } }
) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { name, description } = await req.json();
    const { projectId } = context.params;

    // Verify project ownership
    const project = await prisma.project.findUnique({
      where: {
        id: projectId,
        ownerId: session.user.id,
      },
    });

    if (!project) {
      return new NextResponse("Project not found", { status: 404 });
    }

    // Update project
    const updatedProject = await prisma.project.update({
      where: {
        id: projectId,
      },
      data: {
        name,
        description,
      },
    });

    return NextResponse.json(updatedProject);
  } catch (error) {
    console.error("[PROJECT_PATCH] Error:", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 