import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user || !session.user.id) {
      return NextResponse.json({ error: 'Unauthorized or missing user ID' }, { status: 401 });
    }

    const { installationId } = await request.json();
    if (!installationId) {
      return NextResponse.json({ error: 'Missing installationId' }, { status: 400 });
    }

    // Upsert the integration for this project and installation
    const integration = await prisma.gitHubIntegration.upsert({
      where: {
        projectId,
      },
      update: {
        installationId,
        userId: session.user.id,
      },
      create: {
        projectId,
        installationId,
        userId: session.user.id,
      },
    });

    return NextResponse.json({ integration });
  } catch (error) {
    console.error('Error reusing GitHub integration:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
} 