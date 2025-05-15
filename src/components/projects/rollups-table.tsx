"use client";
import { DataTable } from "@/components/ui/data-table";
import Link from "next/link";
import { Eye } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";

interface Rollup {
  id: string;
  generatedAt: Date;
  summary: string;
  creator: { name: string | null } | null;
}

export function RollupsTable({ rollups, projectId }: { rollups: Rollup[]; projectId: string }) {
  // Helper to determine if a rollup is empty (no tasks, commits, or comments)
  function isEmptyRollup(summary: string) {
    return (
      summary.includes('No tasks completed today.') &&
      summary.includes('No commits today.') &&
      summary.includes('No comments today.')
    );
  }

  const columns: ColumnDef<Rollup>[] = [
    {
      accessorKey: "generatedAt",
      header: "Date",
      cell: ({ row }) => format(new Date(row.original.generatedAt), "MMM d, yyyy"),
    },
    {
      accessorKey: "summary",
      header: "Pulse Summary",
      cell: ({ row }) =>
        isEmptyRollup(row.original.summary)
          ? <span className="italic text-muted-foreground">No Project Pulse Available</span>
          : <span className="text-green-700 font-medium">Pulse ready to view</span>,
    },
    {
      accessorKey: "creator",
      header: "Created By",
      cell: ({ row }) => row.original.creator?.name || "System",
    },
    {
      id: "actions",
      cell: ({ row }) =>
        isEmptyRollup(row.original.summary) ? null : (
          <Link href={`/projects/${projectId}/rollups/${row.original.id}`} className="text-blue-600 hover:underline flex items-center gap-1">
            <Eye className="h-4 w-4" /> View
          </Link>
        ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={rollups}
      emptyMessage="No Project Pulse entries yet"
      searchPlaceholder="Search rollups..."
      searchColumn="summary"
    />
  );
} 