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
    upcomingDeadlines,
    recentActivity,
    // New metrics below
    totalCommitsThisWeek,
    activeTeamMembers,
    dailyRollupStatus,
    connectedGitHubRepos,
    pendingInvitations,
  ] = await Promise.all([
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

    // Get recent activity from all projects the user is a member of
    prisma.auditLog.findMany({
      where: {
        projectId: { in: projectIds },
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

    // --- New metrics ---
    // Total commits this week (across all user projects)
    prisma.taskCommit.count({
      where: {
        task: {
          projectId: { in: projectIds },
        },
        createdAt: { gte: startOfWeek },
      },
    }),

    // Unique team members across all user projects
    prisma.projectMember.findMany({
      where: {
        projectId: { in: projectIds },
        status: "ACTIVE",
      },
      select: { userId: true },
    }),

    // Daily rollup status for each project (has today rollup?)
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

    // Number of projects with GitHub integration
    prisma.project.count({
      where: {
        ownerId: userId,
        githubRepos: { some: {} },
      },
    }),

    // Number of outstanding team invitations
    prisma.teamInvitation.count({
      where: {
        projectId: { in: projectIds },
        status: "PENDING",
      },
    }),
  ]);

  return {
    activeProjects,
    completedTasks,
    upcomingDeadlines,
    recentActivity,
    totalCommitsThisWeek,
    activeTeamMembers: Array.isArray(activeTeamMembers) ? new Set(activeTeamMembers.map(m => m.userId)).size : 0,
    projectPulses: dailyRollupStatus,
    connectedGitHubRepos,
    pendingInvitations,
  };
} 