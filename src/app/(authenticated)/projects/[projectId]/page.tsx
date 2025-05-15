import { getServerSession } from "next-auth";
import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { ProjectHeader } from "@/components/projects/project-header";
import { ProjectNavigation } from "@/components/projects/project-navigation";
import { ProjectTasksTable } from "@/components/projects/project-tasks-table";
import { Task, User, ProjectRole as Role, TaskStatus, TaskPriority, TaskType, ProjectMember } from "@/types";
import { CreateTaskDialog } from "@/components/projects/create-task-dialog";
import { ProjectBoard } from "@/components/projects/project-board";
import { getProjectWithTasks } from "@/actions";
import { RecentActivity } from "@/components/projects/recent-activity";
import { StatusBadgeCard } from "@/components/projects/health/StatusBadgeCard";
import { CodeHealthCard } from "@/components/projects/health/CodeHealthCard";
import { OverdueTasksCard } from "@/components/projects/health/OverdueTasksCard";
import { DueSoonTasksCard } from "@/components/projects/health/DueSoonTasksCard";
import { ProjectTasksSection } from "@/components/projects/ProjectTasksSection";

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
  params: Promise<{
    projectId: string;
  }>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { projectId } = await params;
  const result = await getProjectWithTasks(projectId);
  if (!result || !result.project) {
    notFound();
  }
  const { project, lastLogin } = result;

  const now = new Date();
  const overdueTasks = project.tasks.filter(
    (task: Task) => task.dueDate && new Date(task.dueDate) < now && task.status !== "DONE"
  );
  const dueSoonTasks = project.tasks.filter((task: Task) => {
    if (!task.dueDate || task.status === "DONE") return false;
    const due = new Date(task.dueDate);
    const diff = due.getTime() - now.getTime();
    return diff > 0 && diff <= 1000 * 60 * 60 * 48; // within 48 hours
  });

  return (
    <div className="space-y-6">
      <ProjectHeader project={project} />
      <ProjectNavigation projectId={project.id} rollupTime={project.rollupTime} lastLogin={lastLogin} />
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatusBadgeCard overdueTasks={overdueTasks.length} />
        <CodeHealthCard />
        <OverdueTasksCard overdueTasks={overdueTasks} />
        <DueSoonTasksCard dueSoonTasks={dueSoonTasks} />
      </div>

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
              <ProjectTasksSection tasks={project.tasks} projectId={project.id} />
            </div>
          </div>
        </div>

        {/* Project Activity */}
        <div className="col-span-2">
          <div className="rounded-lg border bg-card">
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
              <RecentActivity projectId={project.id} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 