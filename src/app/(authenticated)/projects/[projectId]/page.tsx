import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { ProjectHeader } from "@/components/projects/project-header";
import { ProjectNavigation } from "@/components/projects/project-navigation";
import { ProjectTasksTable } from "@/components/projects/project-tasks-table";
import { Task, User, Role } from "@/prisma/client";
import { TaskStatus, TaskPriority, TaskType } from "@/types";
import { CreateTaskDialog } from "@/components/projects/create-task-dialog";
import { ProjectBoard } from "@/components/projects/project-board";
import { getProjectWithTasks } from "@/actions";
import { ProjectMember } from "@/types/project";

interface SimpleTask {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  type: TaskType;
  assignee: { name: string } | null;
  createdAt: Date;
}

interface ProjectPageProps {
  params: {
    projectId: string;
  };
}

interface ProjectMemberWithUser extends ProjectMember {
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = await getProjectWithTasks(params.projectId);

  if (!project) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <ProjectHeader project={project} />
      <ProjectNavigation projectId={project.id} />
      
      <div className="grid gap-8 md:grid-cols-2">
        {/* Project Tasks */}
        <div className="col-span-2">
          <div className="rounded-lg border bg-card">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Tasks</h2>
                <CreateTaskDialog
                  projectId={project.id}
                  teamMembers={project.members.map((member: ProjectMember) => member.user)}
                />
              </div>
              <ProjectTasksTable tasks={project.tasks} projectId={project.id} />
            </div>
          </div>
        </div>

        {/* Project Activity */}
        <div className="col-span-2">
          <div className="rounded-lg border bg-card">
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
              <div className="text-sm text-muted-foreground">
                Activity feed coming soon...
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 