import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest, context: unknown) {
  try {
    const { params } = context as { params: { projectId: string; taskId: string } };
    const { taskId } = params;
    // Fetch all TaskCommit records for this task
    const commits = await prisma.taskCommit.findMany({
      where: { taskId },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(commits);
  } catch (error) {
    console.error('Error fetching task commits:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 