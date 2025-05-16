import { getServerSession } from "next-auth";
import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { ProjectHeader } from "@/components/projects/project-header";
import { ProjectNavigation } from "@/components/projects/project-navigation";
import { DocumentDropzone } from "./DocumentDropzone";
import { ProjectDocumentsTable } from "./ProjectDocumentsTable";

export const dynamic = "force-dynamic";

export default async function ProjectDocumentsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      owner: true,
      members: { include: { user: true } },
      tasks: { include: { assignee: true } },
    },
  });
  if (!project) notFound();

  const documents = await prisma.projectDocument.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
    include: { uploadedBy: true },
  });

  // Ensure createdAt is a string for ProjectDocumentsTable
  const documentsForTable = documents.map((doc) => ({
    ...doc,
    createdAt: typeof doc.createdAt === 'string' ? doc.createdAt : doc.createdAt.toISOString(),
    uploadedBy: {
      id: doc.uploadedBy.id,
      name: doc.uploadedBy.name,
      email: doc.uploadedBy.email,
    },
  }));

  return (
    <div className="space-y-6">
      <ProjectHeader project={project} />
      <ProjectNavigation projectId={project.id} />
      <DocumentDropzone projectId={project.id} />
      <div className="rounded-lg border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Documents</h2>
        </div>
        <ProjectDocumentsTable documents={documentsForTable} />
      </div>
    </div>
  );
} 