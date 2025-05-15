"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { TaskPriority, TaskStatus, TaskType } from "@/types";
import { cn } from "@/lib/utils";
import { DataTable } from "@/components/ui/data-table";
import { TaskTypeIcon } from "@/components/projects/health/TaskTypeIcon";
import { Input } from "@/components/ui/input";
import type { ReactNode } from "react";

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
  customHeader?: (searchInput: ReactNode) => ReactNode;
}

export function ProjectTasksTable({ tasks, projectId, customHeader }: ProjectTasksTableProps) {
  const columns: ColumnDef<Task>[] = [
    {
      accessorKey: "title",
      header: "Title",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as TaskStatus;
        let colorClass = "";
        let label: string = status;
        if (status === "OPEN") {
          colorClass = "bg-gray-200 text-gray-700";
          label = "To Do";
        } else if (status === "IN_PROGRESS") {
          colorClass = "bg-blue-200 text-blue-700";
          label = "In Progress";
        } else if (status === "DONE") {
          colorClass = "bg-green-200 text-green-700";
          label = "Done";
        }
        return (
          <Badge variant="outline" className={colorClass}>
            {label}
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
        let label: string = type;
        if (type === "BUG") label = "Bug";
        else if (type === "FEATURE") label = "Feature";
        else if (type === "IMPROVEMENT") label = "Improvement";
        else if (type === "TASK") label = "Task";
        else if (type === "STORY") label = "Story";
        return (
          <span className="flex items-center gap-1">
            <TaskTypeIcon type={type} showTooltip={false} />
            <span>{label}</span>
          </span>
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
            View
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
      customHeader={customHeader}
    />
  );
} 