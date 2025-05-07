/*
  Warnings:

  - A unique constraint covering the columns `[userId,username]` on the table `GitHubIntegration` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "GitHubIntegration" ADD COLUMN     "installationId" TEXT,
ADD COLUMN     "username" TEXT;

-- CreateTable
CREATE TABLE "GitHubRepository" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "private" BOOLEAN NOT NULL DEFAULT false,
    "integrationId" TEXT NOT NULL,
    "projectId" TEXT,
    "defaultBranch" TEXT NOT NULL DEFAULT 'main',
    "webhookSecret" TEXT,
    "webhookId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GitHubRepository_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GitHubWebhook" (
    "id" TEXT NOT NULL,
    "repositoryId" TEXT NOT NULL,
    "event" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GitHubWebhook_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GitHubRepository_projectId_idx" ON "GitHubRepository"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "GitHubRepository_integrationId_fullName_key" ON "GitHubRepository"("integrationId", "fullName");

-- CreateIndex
CREATE INDEX "GitHubWebhook_repositoryId_idx" ON "GitHubWebhook"("repositoryId");

-- CreateIndex
CREATE INDEX "GitHubWebhook_event_idx" ON "GitHubWebhook"("event");

-- CreateIndex
CREATE UNIQUE INDEX "GitHubIntegration_userId_username_key" ON "GitHubIntegration"("userId", "username");

-- AddForeignKey
ALTER TABLE "GitHubRepository" ADD CONSTRAINT "GitHubRepository_integrationId_fkey" FOREIGN KEY ("integrationId") REFERENCES "GitHubIntegration"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GitHubRepository" ADD CONSTRAINT "GitHubRepository_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GitHubWebhook" ADD CONSTRAINT "GitHubWebhook_repositoryId_fkey" FOREIGN KEY ("repositoryId") REFERENCES "GitHubRepository"("id") ON DELETE CASCADE ON UPDATE CASCADE;
