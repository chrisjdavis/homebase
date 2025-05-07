import { getServerSession } from "next-auth";
import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { ProjectHeader } from "@/components/projects/project-header";
import { ProjectNavigation } from "@/components/projects/project-navigation";
import { CommitsTab } from "@/components/projects/CommitsTab";
import { getProjectWithTasks } from "@/actions";

interface ProjectPageProps {
  params: Promise<{
    projectId: string;
  }>;
}

export default async function CommitsPage({ params }: ProjectPageProps) {
  const { projectId } = await params;
  
  const project = await getProjectWithTasks(projectId);

  if (!project) {
    notFound();
  }

  // Check if GitHub is connected by fetching the integration details
  const githubIntegration = await prisma.gitHubIntegration.findFirst({
    where: { projectId: project.id },
  });

  if (!githubIntegration) {
    redirect(`/projects/${projectId}`);
  }

  return (
    <div className="space-y-6">
      <ProjectHeader project={project} />
      <ProjectNavigation projectId={project.id} />
      
      <div className="rounded-lg border bg-card">
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">Commit History</h2>
          <CommitsTab projectId={project.id} />
        </div>
      </div>
    </div>
  );
} 