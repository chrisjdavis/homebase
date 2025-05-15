import { notFound } from "next/navigation";
import { getProjectWithTasks } from "@/actions";
import { ProjectHeader } from "@/components/projects/project-header";
import { ProjectNavigation } from "@/components/projects/project-navigation";
import { TaskDetails } from "@/components/projects/task-details";

interface TaskPageProps {
  params: Promise<{
    projectId: string;
    taskId: string;
  }>;
}

export default async function TaskPage({ params }: TaskPageProps) {
  const { projectId, taskId } = await params;
  const result = await getProjectWithTasks(projectId);

  if (!result) {
    notFound();
  }

  const { project } = result;

  const task = project.tasks.find((t: import("@/types").Task) => t.id === taskId);

  if (!task) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <ProjectHeader project={project} />
      <ProjectNavigation projectId={project.id} activeTab="List" />
      <TaskDetails task={task} project={project} />
    </div>
  );
} 