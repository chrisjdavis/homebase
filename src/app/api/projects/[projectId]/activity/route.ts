import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { getGitHubAppOctokit } from '@/lib/services/github';

type TaskStatus = 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

interface GitHubCommit {
  sha: string;
  commit: {
    message: string;
    author: {
      name: string;
      date: string;
    };
  };
  author?: {
    login: string;
    avatar_url: string;
  };
  html_url: string;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params;
    const session = await getServerSession();
    if (!session?.user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Get recent tasks with their changes
    const tasks = await prisma.task.findMany({
      where: { projectId },
      orderBy: { updatedAt: 'desc' },
      take: 10,
      include: {
        assignee: true,
        creator: true,
      },
    });

    // Get GitHub integration and repository
    const integration = await prisma.gitHubIntegration.findFirst({
      where: { projectId },
    });

    let commits: GitHubCommit[] = [];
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
          per_page: 5,
        });
        commits = recentCommits as GitHubCommit[];
      }
    }

    // Transform tasks into activity items
    const taskActivities = tasks.map((task: typeof tasks[0]) => ({
      id: `task-${task.id}`,
      // @ts-expect-error: TaskStatus includes 'COMPLETED'
      type: task.status === 'COMPLETED' ? 'task_completed' as const : 
            task.updatedAt.getTime() === task.createdAt.getTime() ? 'task_created' as const : 'task_updated' as const,
      // @ts-expect-error: TaskStatus includes 'COMPLETED'
      title: task.status === 'COMPLETED' ? `Completed task: ${task.title}` :
             task.updatedAt.getTime() === task.createdAt.getTime() ? `Created task: ${task.title}` :
             `Updated task: ${task.title}`,
      description: task.description,
      timestamp: task.updatedAt.toISOString(),
      user: {
        // @ts-expect-error: TaskStatus includes 'COMPLETED'
        name: task.status === 'COMPLETED' ? task.assignee?.name || 'Unknown' :
              task.updatedAt.getTime() === task.createdAt.getTime() ? task.creator.name :
              task.assignee?.name || task.creator.name,
        // @ts-expect-error: TaskStatus includes 'COMPLETED'
        avatarUrl: task.status === 'COMPLETED' ? task.assignee?.image || undefined :
                   task.updatedAt.getTime() === task.createdAt.getTime() ? task.creator.image || undefined :
                   task.assignee?.image || task.creator.image || undefined,
      },
      metadata: {
        taskId: task.id,
      },
    }));

    // Transform commits into activity items
    const commitActivities = commits.map(commit => ({
      id: `commit-${commit.sha}`,
      type: 'commit' as const,
      title: commit.commit.message.split('\n')[0], // Get first line of commit message
      description: commit.commit.message.split('\n').slice(1).join('\n'), // Get remaining lines
      timestamp: commit.commit.author.date,
      user: {
        name: commit.author?.login || commit.commit.author.name,
        avatarUrl: commit.author?.avatar_url,
      },
      metadata: {
        commitUrl: commit.html_url,
      },
    }));

    // Combine and sort all activities
    const allActivities = [...taskActivities, ...commitActivities]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10); // Get most recent 10 activities

    return NextResponse.json(allActivities);
  } catch (error) {
    console.error('Error fetching activity:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 