import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { TaskPriority, TaskStatus, taskTypes, taskPriorities, taskStatuses } from "@/types";
import { authOptions } from "@/lib/auth";
import { z } from "zod";

export async function POST(
  req: Request,
  context: { params: Promise<{ projectId: string }> }
) {
  try {
    console.log("[TASKS_POST] Starting task creation...");
    const session = await getServerSession(authOptions);
    console.log("[TASKS_POST] Session:", session);

    if (!session?.user?.email) {
      console.log("[TASKS_POST] No session or user email found");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get the user's full profile to ensure we have the ID
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true }
    });

    if (!user) {
      console.log("[TASKS_POST] User not found");
      return NextResponse.json({ error: "User not found" }, { status: 401 });
    }

    const rawData = await req.json();
    const taskSchema = z.object({
      title: z.string().min(1).max(100).transform((val) => val.trim()),
      description: z.string().max(1000).optional().transform((val) => val?.trim()),
      priority: z.enum(taskPriorities).optional(),
      status: z.enum(taskStatuses).optional(),
      type: z.enum(taskTypes).optional(),
      assigneeId: z.string().optional(),
      dueDate: z.string().datetime().optional(),
    });
    let validated;
    try {
      validated = taskSchema.parse(rawData);
    } catch (err) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    const { title, description, priority, status, type, assigneeId, dueDate } = validated;
    console.log("[TASKS_POST] Request data:", { title, description, priority, status, type, assigneeId, dueDate });

    // Validate input
    if (!title || !title.trim()) {
      console.log("[TASKS_POST] Title is missing");
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    if (title.length > 100) {
      console.log("[TASKS_POST] Title is too long");
      return NextResponse.json({ error: "Title must be less than 100 characters" }, { status: 400 });
    }

    if (description && description.length > 1000) {
      console.log("[TASKS_POST] Description is too long");
      return NextResponse.json({ error: "Description must be less than 1000 characters" }, { status: 400 });
    }

    // Validate task type and status combinations
    if (type === "BUG" && status === "DONE") {
      console.log("[TASKS_POST] Invalid status for bug type");
      return NextResponse.json({ error: "Bugs cannot be marked as done" }, { status: 400 });
    }

    const params = await context.params;
    const projectId = params.projectId;
    console.log("[TASKS_POST] Looking for project:", projectId);
    
    // Check if user has access to the project
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { ownerId: user.id },
          { members: { some: { userId: user.id } } }
        ]
      }
    });

    if (!project) {
      console.log("[TASKS_POST] Project not found or user does not have access");
      return NextResponse.json({ error: "Project not found or access denied" }, { status: 404 });
    }

    // Verify assignee is a team member if provided
    if (assigneeId) {
      console.log("[TASKS_POST] Verifying assignee:", assigneeId);
      const isTeamMember = await prisma.projectMember.findFirst({
        where: {
          projectId,
          userId: assigneeId
        }
      });

      if (!isTeamMember) {
        console.log("[TASKS_POST] Assignee is not a team member");
        return NextResponse.json({ error: "Assignee must be a team member" }, { status: 400 });
      }
      console.log("[TASKS_POST] Assignee verified as team member");
    }

    // Generate the next shortId for this type in the project
    const safeType = type || "TASK";
    const existingShortIds = await prisma.task.findMany({
      where: { projectId, type: safeType },
      select: { shortId: true },
    });
    const numbers = existingShortIds
      .filter((t: { shortId: string | null }) => !!t.shortId)
      .map((t: { shortId: string | null }) => parseInt(t.shortId!.split('-')[1], 10))
      .filter((n: number) => !isNaN(n));
    const nextNumber = numbers.length > 0 ? Math.max(...numbers) + 1 : 1;
    const shortId = `${safeType.toLowerCase()}-${nextNumber}`;

    console.log("[TASKS_POST] Creating task with data:", {
      shortId,
      title,
      description,
      priority: priority || "MEDIUM",
      status: status || "OPEN",
      type: safeType,
      projectId,
      assigneeId,
      creatorId: user.id,
      dueDate,
    });

    const task = await prisma.task.create({
      data: {
        shortId,
        title,
        description,
        priority: priority || "MEDIUM",
        status: status || "OPEN",
        type: safeType,
        projectId,
        assigneeId,
        creatorId: user.id,
        dueDate: dueDate ? new Date(dueDate) : undefined,
      },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      }
    });
    console.log("[TASKS_POST] Task created successfully:", task);

    return NextResponse.json(task);
  } catch (error) {
    console.error("[TASKS_POST] Error details:", error);
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}

export async function GET(
  req: Request,
  context: { params: Promise<{ projectId: string }> }
) {
  try {
    console.log("[TASKS_GET] Starting task fetch...");
    const session = await getServerSession(authOptions);
    console.log("[TASKS_GET] Session:", session);

    if (!session?.user?.id) {
      console.log("[TASKS_GET] No session or user ID found");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const params = await context.params;
    const projectId = params.projectId;
    console.log("[TASKS_GET] Looking for project:", projectId);
    
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { ownerId: session.user.id },
          { members: { some: { userId: session.user.id } } }
        ]
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true
              }
            }
          }
        },
        tasks: {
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
                image: true
              }
            }
          }
        }
      }
    });

    if (!project) {
      console.log("[TASKS_GET] Project not found or user does not have access:", projectId);
      return NextResponse.json({ error: "Project not found or access denied" }, { status: 404 });
    }

    // Transform the response to include project data with each task
    const tasksWithProject = project.tasks.map((task: typeof project.tasks[0]) => ({
      ...task,
      project: {
        id: project.id,
        name: project.name,
        ownerId: project.ownerId,
        owner: project.owner,
        teamMembers: project.members
      }
    }));

    console.log("[TASKS_GET] Found tasks:", tasksWithProject.length);
    return NextResponse.json(tasksWithProject);
  } catch (error) {
    console.error("[TASKS_GET] Error details:", error);
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}

// Use taskTypes array for validation
const validTaskTypes = taskTypes; 