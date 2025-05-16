import { prisma } from "@/lib/prisma";

export async function getDashboardStats(userId: string) {
  // Get today at midnight
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  // Get start of this week (Monday)
  const now = new Date();
  const dayOfWeek = now.getDay();
  const diffToMonday = (dayOfWeek + 6) % 7;
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - diffToMonday);
  startOfWeek.setHours(0, 0, 0, 0);

  // Fetch all projects owned by the user
  const projects = await prisma.project.findMany({
    where: {
      OR: [
        { ownerId: userId },
        { members: { some: { userId } } },
      ],
    },
    select: { id: true, name: true, rollupTime: true },
  });
  const projectIds = projects.map((p) => p.id);

  const [
    activeProjects,
    completedTasks,
    openTasks,
    recentActivity,
    totalCommitsThisWeek,
    projectPulses,
    activeTeamMembers,
    connectedGitHubRepos,
    pendingInvitations,
  ] = await Promise.all([
    prisma.project.count({
      where: {
        ownerId: userId,
        status: "active",
      },
    }),
    prisma.task.count({
      where: {
        projectId: { in: projectIds },
        status: "DONE",
        updatedAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
        },
      },
    }),
    prisma.task.count({
      where: {
        projectId: { in: projectIds },
        status: "OPEN",
      },
    }),
    prisma.auditLog.findMany({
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
    prisma.taskCommit.count({
      where: {
        task: {
          projectId: { in: projectIds },
        },
        createdAt: { gte: startOfWeek },
      },
    }),
    Promise.all(
      projects.map(async (project) => {
        const rollup = await prisma.dailyRollup.findFirst({
          where: {
            projectId: project.id,
            generatedAt: { gte: today },
          },
        });
        return {
          projectId: project.id,
          projectName: project.name,
          hasTodayRollup: !!rollup,
          pulseTime: project.rollupTime || null,
        };
      })
    ),
    prisma.projectMember.findMany({
      where: {
        projectId: { in: projectIds },
        status: "ACTIVE",
      },
      select: { userId: true },
    }),
    prisma.project.count({
      where: {
        ownerId: userId,
        githubRepos: { some: {} },
      },
    }),
    prisma.teamInvitation.count({
      where: {
        projectId: { in: projectIds },
        status: "PENDING",
      },
    }),
  ]);

  const result = {
    activeProjects,
    completedTasks,
    openTasks,
    recentActivity,
    totalCommitsThisWeek,
    activeTeamMembers: Array.isArray(activeTeamMembers) && activeTeamMembers.length > 0 && 'userId' in activeTeamMembers[0]
      ? new Set(activeTeamMembers.map((m: { userId: string }) => m.userId)).size
      : 0,
    projectPulses: Array.isArray(projectPulses) ? projectPulses : [],
    connectedGitHubRepos,
    pendingInvitations,
  };
  return result;
} 