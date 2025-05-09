import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { taskSchema } from "@/schemas/task";
import { authOptions } from "@/lib/auth";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ projectId: string; taskId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { projectId, taskId } = await params;
    const body = await req.json();
    const validatedData = taskSchema.parse(body);

    // Check if user has access to the project
    const projectMember = await prisma.projectMember.findFirst({
      where: {
        projectId,
        userId: session.user.id,
      },
    });

    if (!projectMember) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    // Update the task
    const updatedTask = await prisma.task.update({
      where: {
        id: taskId,
        projectId,
      },
      data: {
        title: validatedData.title,
        description: validatedData.description,
        status: validatedData.status,
        priority: validatedData.priority,
        type: validatedData.type,
        assigneeId: validatedData.assigneeId || null,
        dueDate: validatedData.dueDate ?? null,
      },
      include: {
        assignee: true,
      },
    });

    return NextResponse.json(updatedTask);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return new NextResponse("Invalid request data", { status: 422 });
    }

    return new NextResponse("Internal error", { status: 500 });
  }
} 