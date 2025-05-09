import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';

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

    return NextResponse.json({ integrations });
  } catch (error) {
    console.error('Error fetching GitHub integrations:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
} 