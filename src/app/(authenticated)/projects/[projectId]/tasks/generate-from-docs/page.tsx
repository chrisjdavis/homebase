import { getProjectWithTasks } from "@/actions";
import { ProjectHeader } from "@/components/projects/project-header";
import { ProjectNavigation } from "@/components/projects/project-navigation";
import DocumentTaskGeneratorClient from "./DocumentTaskGeneratorClient";
import { notFound } from "next/navigation";

interface GenerateFromDocsPageProps {
  params: Promise<{ projectId: string }>;
}

export default async function GenerateFromDocsPage({ params }: GenerateFromDocsPageProps) {
  const { projectId } = await params;
  const result = await getProjectWithTasks(projectId);
  if (!result) notFound();
  const { project, lastLogin } = result;

  return (
    <div className="space-y-6">
      <ProjectHeader project={project} />
      <ProjectNavigation projectId={project.id} activeTab="Documents" />
      <div className="container mx-auto py-8 pt-0">
        <DocumentTaskGeneratorClient projectId={project.id} />
      </div>
    </div>
  );
} 