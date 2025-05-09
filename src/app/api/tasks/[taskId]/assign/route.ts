import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/auth.config";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ taskId: string }> }
) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { assigneeId } = await req.json();
    const { taskId } = await params;

    // Verify task exists and user has access
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: { project: true },
    });

    if (!task) {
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
      return new NextResponse("Assignee must be a team member", { status: 400 });
    }

    // Update task assignee
    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: { assigneeId },
      include: {
        assignee: true,
        creator: true,
      }
    });

    return NextResponse.json(updatedTask);
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ taskId: string }> }
) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { taskId } = await params;

    // Verify task exists and user has access
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: { project: true },
    });

    if (!task) {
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
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Remove task assignee
    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: { assigneeId: null },
      include: {
        assignee: true,
        creator: true,
      }
    });

    return NextResponse.json(updatedTask);
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
} 