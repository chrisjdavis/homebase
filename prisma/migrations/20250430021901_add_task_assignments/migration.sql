/*
  Warnings:

  - Added the required column `creatorId` to the `Task` table without a default value. This is not possible if the table is not empty.

*/
-- First, add the columns as nullable
ALTER TABLE "Task" ADD COLUMN     "assigneeId" TEXT,
ADD COLUMN     "creatorId" TEXT;

-- Update existing tasks to have the project owner as creator
UPDATE "Task" t
SET "creatorId" = p."ownerId"
FROM "Project" p
WHERE t."projectId" = p.id;

-- Now make creatorId required
ALTER TABLE "Task" ALTER COLUMN "creatorId" SET NOT NULL;

-- Add foreign keys
ALTER TABLE "Task" ADD CONSTRAINT "Task_assigneeId_fkey" FOREIGN KEY ("assigneeId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Task" ADD CONSTRAINT "Task_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
