"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ProjectTasksTable } from "@/components/projects/project-tasks-table";
import type { Task, ProjectMember } from "@/types";

interface ProjectTasksSectionProps {
  tasks: Task[];
  projectId: string;
}

/**
 * Renders the quick filter bar and the project tasks table.
 * @param tasks - List of tasks to display
 * @param projectId - The project ID
 */
export const ProjectTasksSection = ({ tasks, projectId }: ProjectTasksSectionProps) => {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const statusOptions = [
    { label: "All", value: "ALL" },
    { label: "To Do", value: "OPEN" },
    { label: "In Progress", value: "IN_PROGRESS" },
    { label: "Done", value: "DONE" },
  ];

  const filteredTasks = statusFilter === "ALL"
    ? tasks
    : tasks.filter((task) => task.status === statusFilter);

  // Custom header to render search and filters inline
  const renderHeader = (searchInput: React.ReactNode) => (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-4 w-full">
      <div className="flex flex-row flex-wrap items-center gap-2" role="tablist" aria-label="Task Status Filters">
        {statusOptions.map(option => (
          <Button
            key={option.value}
            variant={statusFilter === option.value ? "default" : "outline"}
            aria-pressed={statusFilter === option.value}
            onClick={() => setStatusFilter(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>
      <div className="flex-shrink-0 w-full md:w-auto">{searchInput}</div>
    </div>
  );

  return (
    <ProjectTasksTable
      tasks={filteredTasks}
      projectId={projectId}
      customHeader={renderHeader}
    />
  );
}; 