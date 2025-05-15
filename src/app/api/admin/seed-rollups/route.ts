import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authConfig } from '@/auth.config';
import { generateDailyRollup } from '@/lib/services/rollup.service';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authConfig);
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const projects = await prisma.project.findMany({});

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  let totalCreated = 0;
  const results: { project: string; created: string[] }[] = [];

  for (const project of projects) {
    if (!project.pulseEnabled) continue;
    const start = new Date(project.createdAt);
    start.setHours(0, 0, 0, 0);
    // eslint-disable-next-line prefer-const
    let current = new Date(start);
    const createdRollups: string[] = [];
    while (current <= yesterday) {
      // Use rollupTime if set, otherwise default to 00:00
      const rollupDate = new Date(current);
      if (project.rollupTime) {
        const [hours, minutes] = project.rollupTime.split(":").map(Number);
        rollupDate.setHours(hours, minutes, 0, 0);
      } else {
        rollupDate.setHours(0, 0, 0, 0);
      }
      // Check if rollup exists for this date
      const exists = await prisma.dailyRollup.findFirst({
        where: {
          projectId: project.id,
          generatedAt: {
            gte: new Date(rollupDate),
            lt: new Date(rollupDate.getTime() + 24 * 60 * 60 * 1000),
          },
        },
      });
      if (!exists) {
        await generateDailyRollup(project.id, project.ownerId, new Date(rollupDate));
        totalCreated++;
        createdRollups.push(rollupDate.toISOString().slice(0, 10));
      }
      current.setDate(current.getDate() + 1);
    }
    if (createdRollups.length > 0) {
      results.push({ project: project.name, created: createdRollups });
    }
  }

  return NextResponse.json({ totalCreated, details: results });
} 