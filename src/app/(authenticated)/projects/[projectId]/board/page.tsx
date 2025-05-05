import { ProjectBoard } from "@/components/projects/project-board";
import { getProjectWithTasks } from "@/actions";
import { notFound } from "next/navigation";

interface BoardPageProps {
  params: {
    projectId: string;
  };
}

export default async function BoardPage({ params }: BoardPageProps) {
  const project = await getProjectWithTasks(params.projectId);

  if (!project) {
    notFound();
  }

  return <ProjectBoard project={project} />;
} 