"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { format } from "date-fns";
import { TaskPriority, TaskStatus, TaskType } from "@/types";
import { cn } from "@/lib/utils";
import { DataTable } from "@/components/ui/data-table";

interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  type: TaskType;
  assignee: { name: string | null } | null;
  createdAt: Date;
}

interface ProjectTasksTableProps {
  tasks: Task[];
  projectId: string;
}

export function ProjectTasksTable({ tasks, projectId }: ProjectTasksTableProps) {
  const columns: ColumnDef<Task>[] = [
    {
      accessorKey: "title",
      header: "Title",
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => {
        const description = row.getValue("description") as string;
        return <div className="max-w-md truncate">{description || "-"}</div>;
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as TaskStatus;
        return (
          <Badge variant="outline" className="capitalize">
            {status.toLowerCase()}
          </Badge>
        );
      },
    },
    {
      accessorKey: "priority",
      header: "Priority",
      cell: ({ row }) => {
        const priority = row.getValue("priority") as TaskPriority;
        return (
          <Badge
            variant="outline"
            className={cn(
              priority === "HIGH" && "bg-red-100 text-red-700",
              priority === "MEDIUM" && "bg-yellow-100 text-yellow-700",
              priority === "LOW" && "bg-green-100 text-green-700"
            )}
          >
            {priority}
          </Badge>
        );
      },
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => {
        const type = row.getValue("type") as TaskType;
        return (
          <Badge variant="outline" className="capitalize">
            {type.toLowerCase()}
          </Badge>
        );
      },
    },
    {
      accessorKey: "assignee",
      header: "Assignee",
      cell: ({ row }) => {
        const assignee = row.getValue("assignee") as { name: string | null } | null;
        return <div>{assignee?.name || "-"}</div>;
      },
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      cell: ({ row }) => {
        const date = row.getValue("createdAt") as Date;
        return <div>{format(date, "MMM d, yyyy")}</div>;
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const task = row.original;
        return (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.location.href = `/projects/${projectId}/tasks/${task.id}`}
          >
            <Eye className="h-4 w-4" />
            <span className="sr-only">View task</span>
          </Button>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={tasks}
      emptyMessage="No tasks yet"
      searchPlaceholder="Search tasks..."
      searchColumn="title"
    />
  );
} 