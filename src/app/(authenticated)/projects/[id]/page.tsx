import { notFound } from "next/navigation";
import { ProjectBoard } from "@/components/projects/project-board";
import { db } from "@/lib/db";

interface ProjectPageProps {
  params: {
    id: string;
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  if (!params.id) {
    notFound();
  }

  const project = await db.project.findUnique({
    where: { 
      id: params.id 
    },
    include: {
      owner: true,
      issues: {
        include: {
          assignee: true,
        },
      },
    },
  });

  if (!project) {
    notFound();
  }

  return <ProjectBoard project={project} />;
} 