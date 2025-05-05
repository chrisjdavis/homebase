import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { taskTypes, taskPriorities, taskStatuses } from "@/types";

export async function PATCH(
  request: Request,
  { params }: { params: { projectId: string; taskId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      console.error("[TASK_UPDATE] Unauthorized: No session or user email");
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Get the user's full profile to ensure we have the ID
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true }
    });

    if (!user) {
      console.error("[TASK_UPDATE] Unauthorized: User not found");
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { projectId, taskId } = params;

    // Verify project access
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { ownerId: user.id },
          {
            members: {
              some: {
                userId: user.id
              }
            }
          }
        ]
      }
    });

    if (!project) {
      console.error("[TASK_UPDATE] Forbidden: No project access");
      return new NextResponse("Forbidden", { status: 403 });
    }

    const body = await request.json();
    const { status, priority, type, assigneeId, title, description } = body;

    console.log("[TASK_UPDATE] Received update request:", {
      taskId,
      status,
      priority,
      type,
      assigneeId,
      title,
      description
    });

    // Map TODO status to OPEN if needed
    const mappedStatus = status === "TODO" ? "OPEN" : status;

    // Validate status, priority, and type values
    if (mappedStatus && !taskStatuses.includes(mappedStatus)) {
      console.log("[TASK_UPDATE] Invalid status:", mappedStatus, "Valid statuses:", taskStatuses);
      return new NextResponse(`Invalid status. Must be one of: ${taskStatuses.join(", ")}`, { status: 400 });
    }

    if (priority && !taskPriorities.includes(priority)) {
      console.log("[TASK_UPDATE] Invalid priority:", priority, "Valid priorities:", taskPriorities);
      return new NextResponse(`Invalid priority. Must be one of: ${taskPriorities.join(", ")}`, { status: 400 });
    }

    if (type && !taskTypes.includes(type)) {
      console.log("[TASK_UPDATE] Invalid type:", type, "Valid types:", taskTypes);
      return new NextResponse(`Invalid type. Must be one of: ${taskTypes.join(", ")}`, { status: 400 });
    }

    // Validate the task exists and belongs to the project
    const existingTask = await prisma.task.findFirst({
      where: {
        id: taskId,
        projectId: projectId,
      },
    });

    if (!existingTask) {
      console.error("[TASK_UPDATE] Task not found:", taskId);
      return new NextResponse("Task not found", { status: 404 });
    }

    console.log("[TASK_UPDATE] Current task state:", existingTask);

    // Update the task with validated values
    const updateData = {
      ...(status && { status: mappedStatus }),
      ...(priority && { priority }),
      ...(type && { type }),
      ...(assigneeId !== undefined && { assigneeId }),
      ...(title && { title }),
      ...(description !== undefined && { description }),
    };

    console.log("[TASK_UPDATE] Updating task with data:", updateData);

    const updatedTask = await prisma.task.update({
      where: {
        id: taskId,
      },
      data: updateData,
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          }
        }
      }
    });

    console.log("[TASK_UPDATE] Task updated successfully:", updatedTask);

    return NextResponse.json(updatedTask);
  } catch (error) {
    console.error("[TASK_UPDATE] Error:", error);
    return new NextResponse(
      error instanceof Error ? error.message : "Internal Error",
      { status: 500 }
    );
  }
} 