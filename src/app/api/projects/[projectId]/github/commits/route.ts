import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { getGitHubAppOctokit } from '@/lib/services/github';

export async function GET(
  request: Request,
  context: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await context.params;
    const session = await getServerSession();
    if (!session?.user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Get the GitHub integration and repository information
    const integration = await prisma.gitHubIntegration.findFirst({
      where: { projectId },
    });

    if (!integration) {
      return new NextResponse('No GitHub integration found', { status: 404 });
    }

    // Get the repository information
    const repository = await prisma.gitHubRepository.findFirst({
      where: { projectId },
    });

    if (!repository) {
      return new NextResponse('No GitHub repository connected', { status: 404 });
    }

    const octokit = await getGitHubAppOctokit();
    const [owner, repo] = repository.fullName.split('/');

    const { data: commits } = await octokit.rest.repos.listCommits({
      owner,
      repo,
      per_page: 30,
    });

    return NextResponse.json(commits);
  } catch (error) {
    console.error('Error fetching commits:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 