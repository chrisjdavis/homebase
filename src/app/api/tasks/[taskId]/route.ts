import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/auth.config";
import { z } from "zod";
import { taskPriorities, taskStatuses, taskTypes } from "@/types";

const updateTaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().nullable(),
  status: z.enum(taskStatuses),
  priority: z.enum(taskPriorities),
  type: z.enum(taskTypes),
  assigneeId: z.string().nullable(),
  projectId: z.string(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ taskId: string }> }
) {
  try {
    const session = await getServerSession(authConfig);
    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { taskId } = await params;
    const body = await request.json();
    const validatedData = updateTaskSchema.parse(body);

    // Verify user has access to the project
    const project = await prisma.project.findUnique({
      where: { id: validatedData.projectId },
      include: {
        members: {
          select: { userId: true },
        },
      },
    });

    if (!project) {
      return new NextResponse("Project not found", { status: 404 });
    }

    const isProjectMember =
      project.ownerId === session.user.id ||
      project.members.some((member) => member.userId === session.user.id);

    if (!isProjectMember) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Update the task
    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: {
        title: validatedData.title,
        description: validatedData.description,
        status: validatedData.status,
        priority: validatedData.priority,
        type: validatedData.type,
        assigneeId: validatedData.assigneeId,
      },
    });

    return NextResponse.json(updatedTask);
  } catch (error) {
    console.error("[TASK_UPDATE]", error);
    if (error instanceof z.ZodError) {
      return new NextResponse("Invalid request data", { status: 422 });
    }

    return new NextResponse("Internal error", { status: 500 });
  }
} 