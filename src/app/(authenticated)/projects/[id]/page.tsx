import { notFound } from "next/navigation";
import { ProjectBoard } from "@/components/projects/project-board";
import { db } from "@/lib/db";

interface ProjectPageProps {
  params: {
    id: string;
  };
}

export default async function ProjectPage(props: ProjectPageProps) {
  const projectId = props.params.id;
  
  const project = await db.project.findUnique({
    where: { 
      id: projectId 
    },
    include: {
      owner: true,
      issues: {
        include: {
          assignee: true,
        },
      },
      tasks: true,
    },
  });

  if (!project) {
    notFound();
  }

  return <ProjectBoard project={project} />;
} 