import { ProjectBoard } from "@/components/projects/project-board";
import { getProjectWithTasks } from "@/actions";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{ projectId: string }>;
}

export default async function BoardPage({ params }: PageProps) {
  const { projectId } = await params;
  const result = await getProjectWithTasks(projectId);

  if (!result) {
    notFound();
  }

  const { project } = result;

  return <ProjectBoard project={project} />;
} 