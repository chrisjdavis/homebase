import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { taskSchema } from "@/schemas/task";
import { authOptions } from "@/lib/auth";

export async function PATCH(req: Request) {
  try {
    const url = new URL(req.url);
    const pathParts = url.pathname.split('/');
    const projectIndex = pathParts.indexOf('projects');
    const tasksIndex = pathParts.indexOf('tasks');
    const projectId = projectIndex !== -1 ? pathParts[projectIndex + 1] : undefined;
    const taskId = tasksIndex !== -1 ? pathParts[tasksIndex + 1] : undefined;

    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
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
      select: {
        id: true,
        shortId: true,
        title: true,
        description: true,
        status: true,
        priority: true,
        type: true,
        createdAt: true,
        updatedAt: true,
        dueDate: true,
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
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

export async function GET(req: Request) {
  const url = new URL(req.url);
  const pathParts = url.pathname.split('/');
  const projectIndex = pathParts.indexOf('projects');
  const tasksIndex = pathParts.indexOf('tasks');
  const projectId = projectIndex !== -1 ? pathParts[projectIndex + 1] : undefined;
  const taskId = tasksIndex !== -1 ? pathParts[tasksIndex + 1] : undefined;

  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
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
    // Fetch the task, including shortId and assignee
    const task = await prisma.task.findUnique({
      where: {
        id: taskId,
        projectId,
      },
      select: {
        id: true,
        shortId: true,
        title: true,
        description: true,
        status: true,
        priority: true,
        type: true,
        createdAt: true,
        updatedAt: true,
        dueDate: true,
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    });
    if (!task) {
      return new NextResponse("Not found", { status: 404 });
    }
    return NextResponse.json(task);
  } catch (error) {
    return new NextResponse("Internal error", { status: 500 });
  }
} 