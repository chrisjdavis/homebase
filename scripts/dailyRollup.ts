#!/usr/bin/env ts-node

require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const { generateDailyRollup } = require('../src/lib/services/rollup.service');

const prisma = new PrismaClient();

/**
 * Main entry point for the daily rollup scheduler script.
 * Finds all projects with rollupTime matching the current UTC time (HH:mm),
 * and generates a daily rollup for each.
 */
async function main() {
  const now = new Date();
  const utcHours = now.getUTCHours().toString().padStart(2, '0');
  const utcMinutes = now.getUTCMinutes().toString().padStart(2, '0');
  const currentTime = `${utcHours}:${utcMinutes}`;

  // Find all projects with rollupTime matching current time
  const projects = await prisma.project.findMany({
    where: {
      rollupTime: currentTime,
    },
    select: {
      id: true,
      ownerId: true,
      name: true,
    },
  });

  if (projects.length === 0) {
    return;
  }

  for (const project of projects) {
    try {
      const rollup = await generateDailyRollup(project.id, project.ownerId, now);
    } catch (err) {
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