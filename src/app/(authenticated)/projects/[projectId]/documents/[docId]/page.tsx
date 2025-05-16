import React from "react";
import ReactMarkdown from "react-markdown";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getDocument } from "@/lib/documentStorage";
import { ProjectHeader } from "@/components/projects/project-header";
import { ProjectNavigation } from "@/components/projects/project-navigation";

export default async function DocumentViewerPage({ params }: { params: Promise<{ projectId: string; docId: string }> }) {
  const { projectId, docId } = await params;

  // Fetch project for header/nav
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      owner: true,
      members: { include: { user: true } },
      tasks: { include: { assignee: true } },
    },
  });
  if (!project) notFound();

  // Fetch document metadata from DB
  const doc = await prisma.projectDocument.findUnique({
    where: { id: docId },
    select: {
      id: true,
      originalName: true,
      filename: true,
      mimeType: true,
      size: true,
      createdAt: true,
      uploadedBy: { select: { id: true, name: true, email: true } },
    },
  });
  if (!doc) notFound();

  // Fetch the raw markdown content
  let content: string | null = null;
  try {
    const buffer = await getDocument({ projectId, filename: doc.filename });
    content = buffer.toString("utf-8");
  } catch {
    notFound();
  }
  if (!content) notFound();

  return (
    <div className="space-y-6">
      <ProjectHeader project={project} />
      <ProjectNavigation projectId={project.id} activeTab="Documents" />
      <div className="py-5 !pt-0 px-4">
        <div>
          <Link href={`/projects/${projectId}/documents`} className="text-blue-600 hover:underline">
            ← Back to Documents
          </Link>
          <h1 className="text-2xl mt-2 font-bold">{doc.originalName}</h1>
        </div>
        <div className="prose prose-invert dark:prose-invert bg-card rounded-lg p-6 markdown-body">
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
} 