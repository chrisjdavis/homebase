import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function GET(
  req: Request,
  context: { params: Promise<{ projectId: string }> }
) {
  try {
    console.log("[TASKS_GET] Starting task fetch...");
    const session = await getServerSession(authOptions);
    console.log("[TASKS_GET] Session:", session);

    if (!session?.user?.email) {
      console.log("[TASKS_GET] No session or user email found");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get the user's full profile to ensure we have the ID
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true }
    });

    if (!user) {
      console.log("[TASKS_GET] User not found");
      return NextResponse.json({ error: "User not found" }, { status: 401 });
    }

    const params = await context.params;
    const projectId = params.projectId;
    console.log("[TASKS_GET] Looking for project:", projectId);
    
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { ownerId: user.id },
          { members: { some: { userId: user.id } } }
        ]
      },
      include: {
        tasks: {
          include: {
            assignee: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true
              }
            },
            creator: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        },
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
        }
      }
    });

    if (!project) {
      console.log("[TASKS_GET] Project not found or user does not have access:", projectId);
      return NextResponse.json({ error: "Project not found or access denied" }, { status: 404 });
    }

    // Transform the response to include project data with each task
    const tasksWithProject = project.tasks.map(task => ({
      ...task,
      project: {
        id: project.id,
        name: project.name,
        ownerId: project.ownerId,
        owner: project.owner,
        teamMembers: project.members.map(member => member.user)
      }
    }));

    console.log("[TASKS_GET] Found tasks:", tasksWithProject.length);
    return NextResponse.json(tasksWithProject);
  } catch (error) {
    console.error("[TASKS_GET] Error details:", error);
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
} 