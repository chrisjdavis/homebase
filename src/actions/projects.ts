import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export async function getProjectWithTasks(projectId: string) {
  const session = await getServerSession(authOptions);
   
  if (!session?.user?.email) {
    redirect("/auth/signin");
  }

  // Get the user's full profile to ensure we have the ID and lastLogin
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, lastLogin: true }
  });

  if (!user) {
    redirect("/auth/signin");
  }

  // Fetch project with members, tasks, and team members
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      name: true,
      description: true,
      status: true,
      ownerId: true,
      createdAt: true,
      updatedAt: true,
      avatarUrl: true,
      rollupTime: true,
      pulseEnabled: true,
      owner: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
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
          projectId: true,
          createdAt: true,
          updatedAt: true,
          dueDate: true,
          assignee: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            }
          }
        }
      },
      members: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            }
          }
        }
      },
      githubRepos: {
        select: {
          id: true,
          name: true,
          fullName: true,
          defaultBranch: true,
          integration: {
            select: {
              id: true,
              installationId: true
            }
          }
        }
      }
    }
  });

  if (!project) {
    return null;
  }

  // Check if user is authorized to view this project
  const isTeamMember = project.members.some((member: import("@/types").ProjectMember) => member.user.id === user.id);
  const isOwner = project.ownerId === user.id;

  if (!isTeamMember && !isOwner) {
    redirect("/projects");
  }

  return { project, lastLogin: user?.lastLogin };
} 