import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProjectHeader } from "@/components/projects/project-header";
import { ProjectNavigation } from "@/components/projects/project-navigation";
import { RollupsTable } from "@/components/projects/rollups-table";
import type { ProjectWithRollups } from "@/types";
import React from "react";

/**
 * Page to list all daily rollups for a project.
 * @param params.projectId - The project ID from the route
 */
export default async function RollupsPage({ params }: { params?: Promise<{ projectId: string }> }) {
  const { projectId } = params ? await params : { projectId: '' };
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      owner: true,
      members: { include: { user: true } },
      dailyRollups: { include: { creator: true }, orderBy: { generatedAt: "desc" } },
    },
  }) as ProjectWithRollups | null;

  if (!project) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <ProjectHeader project={project} />
      <ProjectNavigation projectId={project.id} />
      <div className="rounded-lg border bg-card">
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">Project Pulse</h2>
          <RollupsTable rollups={project.dailyRollups} projectId={project.id} />
        </div>
      </div>
    </div>
  );
} 