import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProjectTasksSection } from "@/components/projects/ProjectTasksSection";
import { ProjectHeader } from "@/components/projects/project-header";
import { ProjectNavigation } from "@/components/projects/project-navigation";
import { CreateTaskDialog } from "@/components/projects/create-task-dialog";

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
      <div className="rounded-lg border bg-card">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Tasks</h2>
            <CreateTaskDialog
              projectId={projectId}
              teamMembers={project.members.map((member: { user: { id: string; name: string | null; email: string; image: string | null } }) => member.user)}
            />
          </div>
          <ProjectTasksSection tasks={project.tasks} projectId={projectId} />
        </div>
      </div>
    </div>
  );
} 