import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProjectTasksTable } from "@/components/projects/project-tasks-table";
import { ProjectHeader } from "@/components/projects/project-header";
import { ProjectNavigation } from "@/components/projects/project-navigation";

interface ProjectListPageProps {
  params: Promise<{
    projectId: string;
  }>;
}

export default async function ProjectListPage({ params }: ProjectListPageProps) {
  const resolvedParams = await params;
  const projectId = resolvedParams.projectId;
  
  const project = await prisma.project.findUnique({
    where: { 
      id: projectId 
    },
    include: {
      owner: true,
      members: {
        include: {
          user: true
        }
      },
      tasks: {
        include: {
          assignee: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true
            }
          }
        }
      },
      githubRepos: {
        select: {
          id: true,
          name: true,
          fullName: true,
          defaultBranch: true,
          integration: {
            select: {
              id: true,
              installationId: true
            }
          }
        }
      }
    },
  });

  if (!project) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <ProjectHeader project={project} />
      <ProjectNavigation projectId={projectId} />
      <ProjectTasksTable tasks={project.tasks} projectId={projectId} />
    </div>
  );
} 