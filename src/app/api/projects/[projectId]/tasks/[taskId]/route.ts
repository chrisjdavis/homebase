import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { TaskStatus } from "@/types";
import { authConfig } from "@/auth.config";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ projectId: string; taskId: string }> }
) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { status } = await req.json();
    const resolvedParams = await context.params;
    const { projectId, taskId } = resolvedParams;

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

    // Update task status
    const updatedTask = await prisma.task.update({
      where: {
        id: taskId,
        projectId,
      },
      data: {
        status: status as TaskStatus,
      },
    });

    return NextResponse.json(updatedTask);
  } catch (error) {
    console.error("[TASK_PATCH] Error:", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 