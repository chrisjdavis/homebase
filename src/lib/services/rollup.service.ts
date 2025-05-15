import { PrismaClient, DailyRollup } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Generates and saves a daily rollup summary for a project for a specific date.
 * @param projectId - The ID of the project
 * @param userId - The ID of the user generating the rollup (usually the owner or system)
 * @param date - The date for the rollup (UTC, at midnight)
 * @returns The created DailyRollup record
 */
export async function generateDailyRollup(projectId: string, userId: string, date: Date): Promise<DailyRollup> {
  // Get the start and end of the day in UTC
  const startOfDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0));
  const endOfDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 23, 59, 59));

  // Fetch completed tasks for the day
  const completedTasks = await prisma.task.findMany({
    where: {
      projectId,
      status: 'DONE',
      updatedAt: { gte: startOfDay, lte: endOfDay },
    },
    select: { shortId: true, title: true, assignee: { select: { name: true } } },
  });

  // Fetch commits for the day (across all project tasks)
  const taskIds = (await prisma.task.findMany({ where: { projectId }, select: { id: true } })).map((t: { id: string }) => t.id);
  const commits = await prisma.taskCommit.findMany({
    where: {
      taskId: { in: taskIds },
      createdAt: { gte: startOfDay, lte: endOfDay },
    },
    select: { message: true, url: true, author: true },
  });

  // Fetch comments for the day (across all project tasks)
  const comments = await prisma.comment.findMany({
    where: {
      taskId: { in: taskIds },
      createdAt: { gte: startOfDay, lte: endOfDay },
    },
    select: { content: true, user: { select: { name: true } } },
  });

  // Format summary as markdown
  let summary = `# Project Pulse for ${date.toISOString().slice(0, 10)}\n`;
  summary += `\n## Completed Tasks (${completedTasks.length})\n`;
  if (completedTasks.length) {
    summary += completedTasks.map((t: { shortId: string; title: string; assignee?: { name?: string | null } | null }) => `- [${t.shortId}] ${t.title}${t.assignee?.name ? ` (by ${t.assignee.name})` : ''}`).join('\n') + '\n';
  } else {
    summary += 'No tasks completed today.\n';
  }

  summary += `\n## Commits (${commits.length})\n`;
  if (commits.length) {
    summary += commits.map((c: { message: string; url?: string | null; author?: string | null }) => `- ${c.message} (${c.author})${c.url ? ` [view](${c.url})` : ''}`).join('\n') + '\n';
  } else {
    summary += 'No commits today.\n';
  }

  summary += `\n## Comments (${comments.length})\n`;
  if (comments.length) {
    summary += comments.map((c: { content: string; user?: { name?: string | null } | null }) => `- ${c.content} (by ${c.user?.name || 'Unknown'})`).join('\n') + '\n';
  } else {
    summary += 'No comments today.\n';
  }

  // Save rollup
  const rollup = await prisma.dailyRollup.create({
    data: {
      projectId,
      generatedAt: startOfDay,
      summary,
      createdBy: userId,
    },
  });

  return rollup;
}

// TODO: Support custom summary content
// TODO: Support summary distribution (email, notification)
// TODO: Support scheduling/automation 