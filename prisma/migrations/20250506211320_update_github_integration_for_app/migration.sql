/*
  Warnings:

  - You are about to drop the column `accessToken` on the `GitHubIntegration` table. All the data in the column will be lost.
  - You are about to drop the column `refreshToken` on the `GitHubIntegration` table. All the data in the column will be lost.
  - You are about to drop the column `tokenExpiresAt` on the `GitHubIntegration` table. All the data in the column will be lost.
  - You are about to drop the column `username` on the `GitHubIntegration` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[projectId]` on the table `GitHubIntegration` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId,projectId]` on the table `GitHubIntegration` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `projectId` to the `GitHubIntegration` table without a default value. This is not possible if the table is not empty.
  - Added the required column `installationId` to the `GitHubIntegration` table without a default value. This is not possible if the table is not empty.

*/
-- First, delete all existing GitHub integrations since we're moving to a new model
DELETE FROM "GitHubIntegration";

-- DropIndex
DROP INDEX "GitHubIntegration_userId_username_key";

-- AlterTable
ALTER TABLE "GitHubIntegration" DROP COLUMN "accessToken",
DROP COLUMN "refreshToken",
DROP COLUMN "tokenExpiresAt",
DROP COLUMN "username",
ADD COLUMN     "projectId" TEXT NOT NULL,
DROP COLUMN "installationId",
ADD COLUMN     "installationId" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "GitHubIntegration_projectId_key" ON "GitHubIntegration"("projectId");

-- CreateIndex
CREATE INDEX "GitHubIntegration_installationId_idx" ON "GitHubIntegration"("installationId");

-- CreateIndex
CREATE UNIQUE INDEX "GitHubIntegration_userId_projectId_key" ON "GitHubIntegration"("userId", "projectId");

-- AddForeignKey
ALTER TABLE "GitHubIntegration" ADD CONSTRAINT "GitHubIntegration_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
