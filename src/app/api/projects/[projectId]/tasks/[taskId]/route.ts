import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/prisma";
import { taskTypes, taskPriorities, taskStatuses } from "@/types";

export async function PATCH(
  request: Request,
  { params }: { params: { projectId: string; taskId: string } }
) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const resolvedParams = await params;
    const { projectId, taskId } = resolvedParams;

    // Verify project access
    const hasAccess = await prisma.$queryRaw`
      SELECT EXISTS (
        SELECT 1 FROM "Project" p
        LEFT JOIN "_ProjectTeamMembers" ptm ON p.id = ptm."B"
        WHERE p.id = ${projectId}
        AND (p."ownerId" = ${session.user.id} OR ptm."A" = ${session.user.id})
      )
    `;

    if (!hasAccess) {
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
        assignee: true,
        creator: true,
        project: {
          include: {
            owner: true,
            tasks: true,
            issues: true,
            invoices: true
          }
        }
      }
    });

    console.log("[TASK_UPDATE] Task updated successfully:", updatedTask);

    // Get team members in a separate query
    const teamMembers = await prisma.user.findMany({
      where: {
        projects: {
          some: {
            id: projectId
          }
        }
      },
      select: {
        id: true,
        name: true,
        email: true,
        image: true
      }
    });

    // Transform the response to match the expected format
    const transformedTask = {
      ...updatedTask,
      project: {
        ...updatedTask.project,
        teamMembers
      }
    };

    return NextResponse.json(transformedTask);
  } catch (error) {
    console.error("[TASK_UPDATE] Error:", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 