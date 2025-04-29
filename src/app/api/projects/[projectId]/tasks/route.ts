import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { TaskPriority, TaskStatus, TaskType } from "@/types";
import { authConfig } from "@/auth.config";

export async function POST(
  req: Request,
  context: { params: { projectId: string } }
) {
  try {
    console.log("[TASKS_POST] Starting task creation...");
    const session = await getServerSession(authConfig);
    console.log("[TASKS_POST] Session:", session);

    if (!session?.user?.id) {
      console.log("[TASKS_POST] No session or user ID found");
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { title, description, priority, status, type } = await req.json();
    console.log("[TASKS_POST] Request data:", { title, description, priority, status, type });

    if (!title) {
      console.log("[TASKS_POST] Title is missing");
      return new NextResponse("Title is required", { status: 400 });
    }

    const projectId = context.params.projectId;
    console.log("[TASKS_POST] Looking for project:", projectId);
    const project = await prisma.project.findUnique({
      where: {
        id: projectId,
        ownerId: session.user.id,
      },
    });

    if (!project) {
      console.log("[TASKS_POST] Project not found");
      return new NextResponse("Project not found", { status: 404 });
    }

    console.log("[TASKS_POST] Creating task...");
    const task = await prisma.task.create({
      data: {
        title,
        description,
        priority: priority || TaskPriority.MEDIUM,
        status: status || TaskStatus.OPEN,
        type: type || TaskType.TASK,
        projectId,
      },
    });
    console.log("[TASKS_POST] Task created successfully:", task);

    return NextResponse.json(task);
  } catch (error) {
    console.error("[TASKS_POST] Error details:", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 