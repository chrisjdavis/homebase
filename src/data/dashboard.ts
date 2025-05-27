import { prisma } from "@/lib/prisma";
import { AuditLog as _AuditLog } from '@prisma/client'
import { getGitHubAppOctokit } from "@/lib/services/github";

// Helper function to get activity data
async function getActivityData(userId: string) {
  try {
    const projects = await prisma.project.findMany({
      where: {
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } },
        ],
      },
      select: { 
        id: true,
        githubRepos: {
          select: {
            fullName: true
          }
        }
      },
    });
    const projectIds = projects.map((p) => p.id);

    // Get recent tasks
    const tasks = await prisma.task.findMany({
      where: { projectId: { in: projectIds } },
      orderBy: { updatedAt: 'desc' },
      take: 5,
      include: {
        assignee: true,
        creator: true,
        project: {
          select: { name: true }
        }
      },
    });

    // Get GitHub commits for connected repositories
    const octokit = await getGitHubAppOctokit();
    const commitPromises = projects
      .filter(p => p.githubRepos && p.githubRepos.length > 0)
      .flatMap(project => 
        project.githubRepos.map(async repo => {
          try {
            const [owner, repoName] = repo.fullName.split('/');
            const { data: commits } = await octokit.rest.repos.listCommits({
              owner,
              repo: repoName,
              per_page: 3
            });
            
            return commits.map(commit => ({
              id: `commit-${commit.sha}`,
              type: 'commit' as const,
              title: commit.commit.message.split('\n')[0],
              description: commit.commit.message.split('\n').slice(1).join('\n'),
              timestamp: commit.commit.author?.date || new Date().toISOString(),
              user: {
                name: commit.author?.login || commit.commit.author?.name || 'Unknown',
                image: commit.author?.avatar_url || null
              },
              project: {
                name: project.githubRepos[0].fullName
              },
              metadata: {
                commitUrl: commit.html_url
              }
            }));
          } catch (error) {
            console.error(`Error fetching commits for ${repo.fullName}:`, error);
            return [];
          }
        })
      );

    const commitResults = await Promise.all(commitPromises);
    const commits = commitResults.flat();

    // Transform tasks into activity items
    const taskActivities = tasks.map((task) => ({
      id: `task-${task.id}`,
      type: task.status === 'DONE' ? 'task_completed' as const : 
            task.updatedAt.getTime() === task.createdAt.getTime() ? 'task_created' as const : 'task_updated' as const,
      title: task.status === 'DONE' ? `Completed task: ${task.title}` :
             task.updatedAt.getTime() === task.createdAt.getTime() ? `Created task: ${task.title}` :
             `Updated task: ${task.title}`,
      description: task.description || undefined,
      timestamp: task.updatedAt.toISOString(),
      user: {
        name: task.status === 'DONE'
          ? task.assignee?.name || 'Unknown'
          : task.updatedAt.getTime() === task.createdAt.getTime()
            ? task.creator.name || 'Unknown'
            : task.assignee?.name || task.creator.name || 'Unknown',
        image: task.status === 'DONE'
          ? task.assignee?.image || null
          : task.updatedAt.getTime() === task.createdAt.getTime()
            ? task.creator.image || null
            : task.assignee?.image || task.creator.image || null
      },
      project: {
        name: task.project.name
      },
      metadata: {
        taskId: task.id
      }
    }));

    // Combine and sort all activities by date
    const allActivities = [...taskActivities, ...commits]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10); // Limit to 10 most recent activities

    return allActivities;
  } catch (error) {
    console.error('Error fetching activity data:', error);
    return [];
  }
}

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

  // Fetch activity data
  const recentActivity = await getActivityData(userId);

  const [
    activeProjects,
    completedTasks,
    openTasks,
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