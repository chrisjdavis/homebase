import { notFound } from "next/navigation";
import { ProjectBoard } from "@/components/projects/project-board";
import { db } from "@/lib/db";

interface ProjectPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const resolvedParams = await params;
  const projectId = resolvedParams.id;
  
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
      tasks: {
        include: {
          assignee: true,
          creator: true,
        },
      },
    },
  });

  if (!project) {
    notFound();
  }

  return <ProjectBoard project={project} />;
} 