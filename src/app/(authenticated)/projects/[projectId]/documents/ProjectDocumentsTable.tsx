"use client";
import { DataTable } from "@/components/ui/data-table";
import { format } from "date-fns";
import React from "react";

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