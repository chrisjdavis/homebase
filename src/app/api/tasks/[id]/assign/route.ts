import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function POST(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { assigneeId } = await req.json();
    const { id } = context.params;

    // Verify task exists and user has access
    const task = await prisma.task.findUnique({
      where: { id },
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
          { teamMembers: { some: { id: session.user.id } } }
        ]
      }
    });

    if (!project) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Update task assignee
    const updatedTask = await prisma.task.update({
      where: { id },
      data: { assigneeId },
      include: {
        assignee: true
      }
    });

    return NextResponse.json(updatedTask);
  } catch (error) {
    console.error("[TASK_ASSIGN] Error:", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { id } = context.params;

    // Verify task exists and user has access
    const task = await prisma.task.findUnique({
      where: { id },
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
          { teamMembers: { some: { id: session.user.id } } }
        ]
      }
    });

    if (!project) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Remove task assignee
    const updatedTask = await prisma.task.update({
      where: { id },
      data: { assigneeId: null },
      include: {
        assignee: true
      }
    });

    return NextResponse.json(updatedTask);
  } catch (error) {
    console.error("[TASK_UNASSIGN] Error:", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 