import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ProjectSettings } from "@/components/projects/project-settings";
import { ProjectHeader } from "@/components/projects/project-header";
import { ProjectNavigation } from "@/components/projects/project-navigation";

interface ProjectSettingsPageProps {
  params: {
    id: string;
  };
}

export default async function ProjectSettingsPage({ params }: ProjectSettingsPageProps) {
  const project = await db.project.findUnique({
    where: { id: params.id },
    include: {
      owner: true,
    },
  });

  if (!project) {
    notFound();
  }

  return (
    <div className="flex flex-col h-full">
      <div className="w-full max-w-full">
        <ProjectHeader project={project} />
        <ProjectNavigation projectId={project.id} />
      </div>
      <div className="container">
        <ProjectSettings project={project} />
      </div>
    </div>
  );
} 