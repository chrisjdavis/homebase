#!/usr/bin/env ts-node

require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const { generateDailyRollup } = require('../src/lib/services/rollup.service');

const prisma = new PrismaClient();

/**
 * Main entry point for the daily rollup scheduler script.
 * For every project with pulseEnabled, ensures a daily rollup exists for today.
 */
async function main() {
  const now = new Date();
  now.setUTCHours(0, 0, 0, 0); // Set to UTC midnight for today

  // Find all projects with pulseEnabled
  const projects = await prisma.project.findMany({
    where: {
      pulseEnabled: true,
    },
    select: {
      id: true,
      ownerId: true,
      name: true,
    },
  });

  for (const project of projects) {
    try {
      // Check if a rollup already exists for today
      const existing = await prisma.dailyRollup.findFirst({
        where: {
          projectId: project.id,
          generatedAt: {
            gte: now,
            lt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
          },
        },
      });
      if (!existing) {
        await generateDailyRollup(project.id, project.ownerId, now);
        console.log(`[${new Date().toISOString()}] Rollup created for project '${project.name}' (${project.id})`);
      } else {
        console.log(`[${new Date().toISOString()}] Rollup already exists for project '${project.name}' (${project.id})`);
      }
    } catch (err) {
      console.error(`[${new Date().toISOString()}] Error processing project '${project.name}' (${project.id}):`, err);
    }
  }
}

main()
  .catch((err) => {
    console.error('Fatal error in daily rollup script:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 