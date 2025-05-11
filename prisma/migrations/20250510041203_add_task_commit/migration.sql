-- CreateTable
CREATE TABLE "TaskCommit" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "commitSha" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TaskCommit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TaskCommit_taskId_idx" ON "TaskCommit"("taskId");

-- CreateIndex
CREATE INDEX "TaskCommit_commitSha_idx" ON "TaskCommit"("commitSha");

-- CreateIndex
CREATE UNIQUE INDEX "TaskCommit_taskId_commitSha_key" ON "TaskCommit"("taskId", "commitSha");

-- AddForeignKey
ALTER TABLE "TaskCommit" ADD CONSTRAINT "TaskCommit_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE CASCADE ON UPDATE CASCADE;
