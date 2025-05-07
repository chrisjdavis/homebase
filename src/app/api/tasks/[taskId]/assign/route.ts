import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/auth.config";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ taskId: string }> }
) {
  try {
    console.log("[TASK_ASSIGN] Starting task assignment...");
    const session = await getServerSession(authConfig);
    console.log("[TASK_ASSIGN] Session:", session);

    if (!session?.user?.id) {
      console.log("[TASK_ASSIGN] No session or user ID found");
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { assigneeId } = await req.json();
    const { taskId } = await params;
    console.log("[TASK_ASSIGN] Request data:", { taskId, assigneeId });

    // Verify task exists and user has access
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: { project: true },
    });

    if (!task) {
      console.log("[TASK_ASSIGN] Task not found:", taskId);
      return new NextResponse("Task not found", { status: 404 });
    }

    // Verify user has access to the project
    const project = await prisma.project.findFirst({
      where: {
        id: task.projectId,
        OR: [
          { ownerId: session.user.id },
          { members: { some: { userId: session.user.id } } }
        ]
      }
    });

    if (!project) {
      console.log("[TASK_ASSIGN] User does not have access to project:", task.projectId);
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Verify assignee is a team member
    const isTeamMember = await prisma.project.findFirst({
      where: {
        id: task.projectId,
        OR: [
          { ownerId: assigneeId },
          { members: { some: { userId: assigneeId } } }
        ]
      }
    });

    if (!isTeamMember) {
      console.log("[TASK_ASSIGN] Assignee is not a team member:", assigneeId);
      return new NextResponse("Assignee must be a team member", { status: 400 });
    }

    // Update task assignee
    console.log("[TASK_ASSIGN] Updating task assignee...");
    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: { assigneeId },
      include: {
        assignee: true,
        creator: true,
      }
    });
    console.log("[TASK_ASSIGN] Task updated successfully:", updatedTask);

    return NextResponse.json(updatedTask);
  } catch (error) {
    console.error("[TASK_ASSIGN] Error details:", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ taskId: string }> }
) {
  try {
    console.log("[TASK_UNASSIGN] Starting task unassignment...");
    const session = await getServerSession(authConfig);
    console.log("[TASK_UNASSIGN] Session:", session);

    if (!session?.user?.id) {
      console.log("[TASK_UNASSIGN] No session or user ID found");
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { taskId } = await params;
    console.log("[TASK_UNASSIGN] Request data:", { taskId });

    // Verify task exists and user has access
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: { project: true },
    });

    if (!task) {
      console.log("[TASK_UNASSIGN] Task not found:", taskId);
      return new NextResponse("Task not found", { status: 404 });
    }

    // Verify user has access to the project
    const project = await prisma.project.findFirst({
      where: {
        id: task.projectId,
        OR: [
          { ownerId: session.user.id },
          { members: { some: { userId: session.user.id } } }
        ]
      }
    });

    if (!project) {
      console.log("[TASK_UNASSIGN] User does not have access to project:", task.projectId);
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Remove task assignee
    console.log("[TASK_UNASSIGN] Removing task assignee...");
    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: { assigneeId: null },
      include: {
        assignee: true,
        creator: true,
      }
    });
    console.log("[TASK_UNASSIGN] Task updated successfully:", updatedTask);

    return NextResponse.json(updatedTask);
  } catch (error) {
    console.error("[TASK_UNASSIGN] Error details:", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 