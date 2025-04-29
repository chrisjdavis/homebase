"use client";

import { useState, useMemo } from "react";
import { DndContext, DragEndEvent } from "@dnd-kit/core";
import { ProjectHeader } from "@/components/projects/project-header";
import { ProjectNavigation } from "@/components/projects/project-navigation";
import { Button } from "@/components/ui/button";
import { Filter } from "lucide-react";
import { ProjectWithOwner, IssueWithAssignee, TaskStatus } from "@/types";
import { CreateTaskDialog } from "./create-task-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TaskColumn } from "./task-column";

type SortOption = "priority" | "dueDate" | "status";

interface ProjectBoardProps {
  project: ProjectWithOwner;
}

export function ProjectBoard({ project }: ProjectBoardProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("priority");
  const [filterDialogOpen, setFilterDialogOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "ALL">("ALL");
  const [priorityFilter, setPriorityFilter] = useState<"ALL" | "LOW" | "MEDIUM" | "HIGH">("ALL");

  const filteredAndSortedIssues = useMemo(() => {
    let issues = project.issues;

    // Apply search filter
    if (searchQuery) {
      issues = issues.filter(issue =>
        issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== "ALL") {
      issues = issues.filter(issue => issue.status === statusFilter);
    }

    // Apply priority filter
    if (priorityFilter !== "ALL") {
      issues = issues.filter(issue => issue.priority === priorityFilter);
    }

    // Sort issues
    return [...issues].sort((a, b) => {
      switch (sortBy) {
        case "priority":
          return getPriorityWeight(b.priority) - getPriorityWeight(a.priority);
        case "dueDate":
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime();
        case "status":
          return getStatusWeight(b.status) - getStatusWeight(a.status);
        default:
          return 0;
      }
    });
  }, [project.issues, searchQuery, sortBy, statusFilter, priorityFilter]);

  const issuesByStatus = useMemo(() => {
    return {
      OPEN: filteredAndSortedIssues.filter(issue => issue.status === "OPEN"),
      IN_PROGRESS: filteredAndSortedIssues.filter(issue => issue.status === "IN_PROGRESS"),
      DONE: filteredAndSortedIssues.filter(issue => issue.status === "DONE"),
    };
  }, [filteredAndSortedIssues]);

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    
    if (!over) return;

    const taskId = active.id as string;
    const newStatus = over.id as TaskStatus;

    try {
      const response = await fetch(`/api/projects/${project.id}/tasks/${taskId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update task status");
      }

      // Refresh the page to get updated data
      window.location.reload();
    } catch (error) {
      console.error("Failed to update task status:", error);
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="container py-4">
        <ProjectHeader project={project} />
        <ProjectNavigation projectId={project.id} />
        
        {/* Action Bar */}
        <div className="flex items-center justify-between py-4">
          <CreateTaskDialog projectId={project.id} />
          <div className="flex items-center gap-2">
            <Dialog open={filterDialogOpen} onOpenChange={setFilterDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Filter Tasks</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Search</label>
                    <Input
                      placeholder="Search tasks..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Status</label>
                    <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as TaskStatus | "ALL")}>
                      <SelectTrigger>
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">All</SelectItem>
                        <SelectItem value="OPEN">To-do</SelectItem>
                        <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                        <SelectItem value="DONE">Done</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Priority</label>
                    <Select value={priorityFilter} onValueChange={(value) => setPriorityFilter(value as "ALL" | "LOW" | "MEDIUM" | "HIGH")}>
                      <SelectTrigger>
                        <SelectValue placeholder="Filter by priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">All</SelectItem>
                        <SelectItem value="LOW">Low</SelectItem>
                        <SelectItem value="MEDIUM">Medium</SelectItem>
                        <SelectItem value="HIGH">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="priority">Priority</SelectItem>
                <SelectItem value="dueDate">Due Date</SelectItem>
                <SelectItem value="status">Status</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Board Content */}
        <DndContext onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-3 gap-4">
            <TaskColumn
              title="To-do"
              status="OPEN"
              tasks={issuesByStatus.OPEN}
            />
            <TaskColumn
              title="In Progress"
              status="IN_PROGRESS"
              tasks={issuesByStatus.IN_PROGRESS}
            />
            <TaskColumn
              title="Done"
              status="DONE"
              tasks={issuesByStatus.DONE}
            />
          </div>
        </DndContext>
      </div>
    </div>
  );
}

function getPriorityWeight(priority: string): number {
  switch (priority) {
    case "HIGH": return 3;
    case "MEDIUM": return 2;
    case "LOW": return 1;
    default: return 0;
  }
}

function getStatusWeight(status: string): number {
  switch (status) {
    case "DONE": return 3;
    case "IN_PROGRESS": return 2;
    case "OPEN": return 1;
    default: return 0;
  }
} 