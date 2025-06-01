"use client";
import { DataTable } from "@/components/ui/data-table";
import { format } from "date-fns";
import React from "react";
import { useRouter } from "next/navigation";

export type ProjectDocument = {
  id: string;
  originalName: string;
  filename: string;
  mimeType: string;
  size: number;
  createdAt: string;
  uploadedBy: { id: string; name: string | null; email: string };
};

export function ProjectDocumentsTable({ documents }: { documents: ProjectDocument[] }) {
  const router = useRouter();
  async function handleDelete(projectId: string, docId: string) {
    if (!confirm("Are you sure you want to delete this document? This action cannot be undone.")) return;
    try {
      const res = await fetch(`/api/projects/${projectId}/documents/${docId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete document");
      router.refresh();
    } catch (err) {
      alert("Error deleting document");
    }
  }
  const columns = [
    {
      accessorKey: "originalName",
      header: "Name",
      cell: ({ row }: { row: { original: ProjectDocument } }) => row.original.originalName,
    },
    {
      accessorKey: "uploadedBy",
      header: "Uploaded By",
      cell: ({ row }: { row: { original: ProjectDocument } }) => row.original.uploadedBy?.name || row.original.uploadedBy?.email,
    },
    {
      accessorKey: "size",
      header: "Size",
      cell: ({ row }: { row: { original: ProjectDocument } }) => `${(row.original.size / 1024).toFixed(1)} KB`,
    },
    {
      accessorKey: "createdAt",
      header: "Date",
      cell: ({ row }: { row: { original: ProjectDocument } }) => format(new Date(row.original.createdAt), "yyyy-MM-dd HH:mm"),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }: { row: { original: ProjectDocument } }) => (
        <div className="flex gap-2">
          <a
            href={`./documents/${row.original.id}`}
            className="text-green-600 hover:underline"
          >
            View Document
          </a>
          <button
            className="text-red-600 hover:underline"
            onClick={() => handleDelete(row.original.uploadedBy.id, row.original.id)}
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={documents}
      emptyMessage="No documents found."
      searchPlaceholder="Search documents..."
      searchColumn="originalName"
    />
  );
} 