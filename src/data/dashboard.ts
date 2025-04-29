import { prisma } from "@/lib/prisma";

export async function getDashboardStats(userId: string) {
  const [activeProjects, completedTasks, upcomingDeadlines, recentActivity] = await Promise.all([
    // Get count of active projects
    prisma.project.count({
      where: {
        ownerId: userId,
        status: "active",
      },
    }),

    // Get count of completed tasks this week
    prisma.issue.count({
      where: {
        OR: [
          { assigneeId: userId },
          { creatorId: userId },
        ],
        status: "CLOSED",
        updatedAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
        },
      },
    }),

    // Get count of upcoming deadlines
    prisma.issue.count({
      where: {
        OR: [
          { assigneeId: userId },
          { creatorId: userId },
        ],
        status: "OPEN",
      },
    }),

    // Get recent activity
    prisma.auditLog.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
      include: {
        user: {
          select: {
            name: true,
          },
        },
      },
    }),
  ]);

  return {
    activeProjects,
    completedTasks,
    upcomingDeadlines,
    recentActivity,
  };
} 