import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

/**
 * POST /api/projects/[projectId]/tasks/[taskId]/comments
 * Adds a comment to a task.
 * @param req - Next.js request object
 * @returns The created comment or an error
 */
export async function POST(req: NextRequest, context: unknown) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { content } = await req.json();
    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    const { params } = context as { params: { projectId: string; taskId: string } };
    const { projectId, taskId } = params;

    // Optionally: Check if task exists and belongs to project
    const task = await prisma.task.findUnique({ where: { id: taskId, projectId } });
    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        userId: session.user.id,
        taskId,
      },
      include: {
        user: true,
      },
    });

    // Return the user as 'author' for frontend compatibility
    return NextResponse.json({
      ...comment,
      author: comment.user,
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * GET /api/projects/[projectId]/tasks/[taskId]/comments
 * Returns all comments for a task, including author info.
 */
export async function GET(req: NextRequest, context: unknown) {
  try {
    const { params } = context as { params: { projectId: string; taskId: string } };
    const { projectId, taskId } = params;
    // Optionally: Check if task exists and belongs to project
    const task = await prisma.task.findUnique({ where: { id: taskId, projectId } });
    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }
    const comments = await prisma.comment.findMany({
      where: { taskId },
      orderBy: { createdAt: 'asc' },
      include: { user: true },
    });
    // Map user to author for frontend compatibility
    const result = comments.map((comment: typeof comments[0]) => ({
      ...comment,
      author: comment.user,
    }));
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 