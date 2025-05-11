/*
  Warnings:

  - A unique constraint covering the columns `[projectId,shortId]` on the table `Task` will be added. If there are existing duplicate values, this will fail.
  - Made the column `shortId` on table `Task` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Task" ALTER COLUMN "shortId" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Task_projectId_shortId_key" ON "Task"("projectId", "shortId");
