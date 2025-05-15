import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { getGitHubAppOctokit } from '@/lib/services/github';

type ActivityItem = {
  id: string;
  type: string;
  title: string;
  description?: string;
  timestamp: string;
  user?: {
    name?: string;
    avatarUrl?: string;
  };
  metadata?: Record<string, unknown>;
};

// Minimal type for GitHub commit data used in mapping
type GitHubCommit = {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: { date: string; name: string };
  };
  author?: {
    login?: string;
    avatar_url?: string;
  };
};

export async function GET(request: Request) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const userId = session.user.id;

    // Get all projects the user owns or is a member of
    const projects = await prisma.project.findMany({
      where: {
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } },
        ],
      },
      select: { id: true },
    });
    const projectIds = projects.map((p) => p.id);

    let allActivities: ActivityItem[] = [];

    for (const projectId of projectIds) {
      // Get recent tasks
      const tasks = await prisma.task.findMany({
        where: { projectId },
        orderBy: { updatedAt: 'desc' },
        take: 5,
        include: {
          assignee: true,
          creator: true,
        },
      });

      // Get GitHub integration and repository
      const integration = await prisma.gitHubIntegration.findFirst({
        where: { projectId },
      });

      let commits: unknown[] = [];
      if (integration) {
        const repository = await prisma.gitHubRepository.findFirst({
          where: { projectId },
        });
        if (repository) {
          const octokit = await getGitHubAppOctokit();
          const [owner, repo] = repository.fullName.split('/');
          const { data: recentCommits } = await octokit.rest.repos.listCommits({
            owner,
            repo,
            per_page: 3,
          });
          commits = recentCommits;
        }
      }

      // Transform tasks into activity items
      const taskActivities: ActivityItem[] = tasks.map((task: typeof tasks[0]) => ({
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
            ? task.assignee?.name || undefined
            : task.updatedAt.getTime() === task.createdAt.getTime()
              ? task.creator.name || undefined
              : task.assignee?.name || task.creator.name || undefined,
          avatarUrl: task.status === 'DONE'
            ? task.assignee?.image || undefined
            : task.updatedAt.getTime() === task.createdAt.getTime()
              ? task.creator.image || undefined
              : task.assignee?.image || task.creator.image || undefined,
        },
        metadata: {
          taskId: task.id,
          projectId,
        },
      }));

      // Transform commits into activity items
      const commitActivities: ActivityItem[] = commits.map(c => {
        const commit = c as GitHubCommit;
        return {
          id: `commit-${commit.sha}`,
          type: 'commit',
          title: commit.commit.message.split('\n')[0],
          description: commit.commit.message.split('\n').slice(1).join('\n'),
          timestamp: commit.commit.author.date,
          user: {
            name: commit.author?.login || commit.commit.author.name,
            avatarUrl: commit.author?.avatar_url,
          },
          metadata: {
            commitUrl: commit.html_url,
            projectId,
          },
        };
      });

      allActivities = allActivities.concat(taskActivities, commitActivities);
    }

    // Combine and sort all activities
    const sortedActivities = allActivities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10);

    return NextResponse.json(sortedActivities);
  } catch (error) {
    console.error('Error fetching dashboard activity:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 