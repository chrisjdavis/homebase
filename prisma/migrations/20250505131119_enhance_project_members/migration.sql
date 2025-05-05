/*
  Warnings:

  - You are about to drop the column `createdAt` on the `ProjectMember` table. All the data in the column will be lost.
  - The `role` column on the `ProjectMember` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "ProjectRole" AS ENUM ('OWNER', 'ADMIN', 'MEMBER', 'VIEWER');

-- CreateEnum
CREATE TYPE "ProjectMemberStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'PENDING', 'BLOCKED');

-- AlterTable
ALTER TABLE "ProjectMember" DROP COLUMN "createdAt",
ADD COLUMN     "canDeleteProject" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canInviteMembers" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canManageRoles" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canManageTasks" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canRemoveMembers" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canUpdateProject" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "createdBy" TEXT,
ADD COLUMN     "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "status" "ProjectMemberStatus" NOT NULL DEFAULT 'ACTIVE',
ADD COLUMN     "updatedBy" TEXT,
DROP COLUMN "role",
ADD COLUMN     "role" "ProjectRole" NOT NULL DEFAULT 'MEMBER';

-- CreateIndex
CREATE INDEX "Project_status_idx" ON "Project"("status");

-- CreateIndex
CREATE INDEX "ProjectMember_role_idx" ON "ProjectMember"("role");

-- CreateIndex
CREATE INDEX "ProjectMember_status_idx" ON "ProjectMember"("status");
