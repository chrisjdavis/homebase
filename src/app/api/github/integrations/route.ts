import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { GitHubService } from '@/lib/services/github';

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const integrations = await prisma.gitHubIntegration.findMany({
      where: { userId: session.user.id },
      select: {
        id: true,
        installationId: true,
        projectId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Deduplicate by installationId
    const uniqueInstallations = Array.from(
      new Map(integrations.map(i => [i.installationId, i])).values()
    );

    // Fetch account/org name for each unique installation
    const githubService = GitHubService.getInstance();
    const withDetails = await Promise.all(
      uniqueInstallations.map(async (integration) => {
        const details = await githubService.getInstallationDetails(integration.installationId);
        return {
          ...integration,
          accountLogin: details.login,
          accountType: details.accountType,
        };
      })
    );

    return NextResponse.json({ integrations: withDetails });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
} 