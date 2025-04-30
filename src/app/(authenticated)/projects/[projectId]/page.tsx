import { notFound } from "next/navigation";
import { ProjectBoard } from "@/components/projects/project-board";
import { db } from "@/lib/db";

interface ProjectPageProps {
  params: Promise<{
    projectId: string;
  }>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const resolvedParams = await params;
  const projectId = resolvedParams.projectId;
  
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
      _count: {
        select: {
          tasks: true,
          issues: true,
          invoices: true
        }
      }
    },
  });

  // Get team members in a separate query
  const teamMembers = await db.user.findMany({
    where: {
      projects: {
        some: {
          id: projectId
        }
      }
    },
    select: {
      id: true,
      name: true,
      email: true,
      image: true
    }
  });

  if (!project) {
    notFound();
  }

  return <ProjectBoard project={{ ...project, teamMembers }} />;
} 