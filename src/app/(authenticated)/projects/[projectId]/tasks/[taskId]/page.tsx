import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/auth.config";
import { TaskView } from "@/components/tasks/task-view";

interface TaskPageProps {
  params: Promise<{
    projectId: string;
    taskId: string;
  }>;
}

export default async function TaskPage({ params }: TaskPageProps) {
  const session = await getServerSession(authConfig);
  const { taskId, projectId } = await params;

  if (!session?.user?.id) {
    return notFound();
  }

  // First verify project access using a raw query
  const hasAccess = await prisma.$queryRaw`
    SELECT EXISTS (
      SELECT 1 FROM "Project" p
      LEFT JOIN "_ProjectTeamMembers" ptm ON p.id = ptm."B"
      WHERE p.id = ${projectId}
      AND (p."ownerId" = ${session.user.id} OR ptm."A" = ${session.user.id})
    )
  `;

  if (!hasAccess) {
    return notFound();
  }

  // Get basic task data
  const task = await prisma.task.findUnique({
    where: {
      id: taskId,
      projectId: projectId
    },
    include: {
      assignee: true,
      creator: true,
      project: {
        include: {
          owner: true
        }
      }
    }
  });

  if (!task) {
    return notFound();
  }

  // Get team members separately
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

  // Combine the data
  const taskWithRelations = {
    ...task,
    project: {
      ...task.project,
      teamMembers
    }
  };

  return <TaskView task={taskWithRelations} currentUserId={session.user.id} />;
} 