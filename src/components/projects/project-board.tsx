"use client";

import { useState, useMemo } from "react";
import { DndContext, DragEndEvent } from "@dnd-kit/core";
import { ProjectHeader } from "@/components/projects/project-header";
import { ProjectNavigation } from "@/components/projects/project-navigation";
import { Button } from "@/components/ui/button";
import { Filter } from "lucide-react";
import { ProjectWithOwner, IssueWithAssignee, TaskStatus, TaskPriority, TaskType, TaskWithAssignee } from "@/types";
import { CreateTaskDialog } from "./create-task-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TaskColumn } from "./task-column";

type SortOption = "priority" | "dueDate" | "status";

interface ProjectBoardProps {
  project: ProjectWithOwner & {
    tasks: {
      id: string;
      title: string;
      description: string | null;
      status: TaskStatus;
      priority: TaskPriority;
      type: TaskType;
      projectId: string;
      createdAt: Date;
      updatedAt: Date;
      assignee: {
        id: string;
        name: string | null;
        email: string;
        image: string | null;
      } | null;
    }[];
  };
}

export function ProjectBoard({ project }: ProjectBoardProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("priority");
  const [filterDialogOpen, setFilterDialogOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "ALL">("ALL");
  const [priorityFilter, setPriorityFilter] = useState<"ALL" | "LOW" | "MEDIUM" | "HIGH">("ALL");

  const filteredAndSortedTasks = useMemo(() => {
    let tasks = project.tasks;

    // Apply search filter
    if (searchQuery) {
      tasks = tasks.filter((task: { title: string; description: string | null }) =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== "ALL") {
      tasks = tasks.filter((task: { status: TaskStatus }) => task.status === statusFilter);
    }

    // Apply priority filter
    if (priorityFilter !== "ALL") {
      tasks = tasks.filter((task: { priority: TaskPriority }) => task.priority === priorityFilter);
    }

    // Sort tasks
    return [...tasks].sort((a, b) => {
      switch (sortBy) {
        case "priority":
          return getPriorityWeight(b.priority) - getPriorityWeight(a.priority);
        case "status":
          return getStatusWeight(b.status) - getStatusWeight(a.status);
        default:
          return 0;
      }
    });
  }, [project.tasks, searchQuery, sortBy, statusFilter, priorityFilter]);

  const tasksByStatus = useMemo(() => {
    return {
      [TaskStatus.OPEN]: filteredAndSortedTasks.filter(task => task.status === TaskStatus.OPEN),
      [TaskStatus.IN_PROGRESS]: filteredAndSortedTasks.filter(task => task.status === TaskStatus.IN_PROGRESS),
      [TaskStatus.DONE]: filteredAndSortedTasks.filter(task => task.status === TaskStatus.DONE),
    };
  }, [filteredAndSortedTasks]);

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    
    if (!over) return;

    const taskData = active.data.current;
    if (!taskData || taskData.type !== "task") {
      console.error("Invalid drag data:", taskData);
      return;
    }

    const taskId = taskData.task.id;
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

  async function handleStatusChange(taskId: string, status: string) {
    try {
      const response = await fetch(`/api/projects/${project.id}/tasks/${taskId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error("Failed to update task status");
      }

      window.location.reload();
    } catch (error) {
      console.error("Failed to update task status:", error);
    }
  }

  async function handlePriorityChange(taskId: string, priority: TaskPriority) {
    try {
      const response = await fetch(`/api/projects/${project.id}/tasks/${taskId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ priority }),
      });

      if (!response.ok) {
        throw new Error("Failed to update task priority");
      }

      window.location.reload();
    } catch (error) {
      console.error("Failed to update task priority:", error);
    }
  }

  async function handleTypeChange(taskId: string, type: TaskType) {
    try {
      const response = await fetch(`/api/projects/${project.id}/tasks/${taskId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ type }),
      });

      if (!response.ok) {
        throw new Error("Failed to update task type");
      }

      window.location.reload();
    } catch (error) {
      console.error("Failed to update task type:", error);
    }
  }

  async function handleAssigneeChange(taskId: string, userId: string | null) {
    try {
      const response = await fetch(`/api/tasks/${taskId}/assign`, {
        method: userId ? "POST" : "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: userId ? JSON.stringify({ assigneeId: userId }) : undefined,
      });

      if (!response.ok) {
        throw new Error("Failed to update task assignment");
      }

      window.location.reload();
    } catch (error) {
      console.error("Failed to update task assignment:", error);
    }
  }

  async function handleTaskUpdate(taskId: string, updates: Partial<TaskWithAssignee>) {
    try {
      const response = await fetch(`/api/projects/${project.id}/tasks/${taskId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error("Failed to update task");
      }

      window.location.reload();
    } catch (error) {
      console.error("Failed to update task:", error);
    }
  }

  return (
    <div className="flex flex-col h-full">
      <ProjectHeader project={project} />
      <ProjectNavigation projectId={project.id} />
      
      <div className="flex-1 py-6 px-0">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Input
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-64"
            />
            <Dialog open={filterDialogOpen} onOpenChange={setFilterDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Filter Tasks</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Status</label>
                    <Select
                      value={statusFilter}
                      onValueChange={(value: TaskStatus | "ALL") => setStatusFilter(value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">All Statuses</SelectItem>
                        <SelectItem value={TaskStatus.OPEN}>Open</SelectItem>
                        <SelectItem value={TaskStatus.IN_PROGRESS}>In Progress</SelectItem>
                        <SelectItem value={TaskStatus.DONE}>Done</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Priority</label>
                    <Select
                      value={priorityFilter}
                      onValueChange={(value: "ALL" | "LOW" | "MEDIUM" | "HIGH") => setPriorityFilter(value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">All Priorities</SelectItem>
                        <SelectItem value="LOW">Low</SelectItem>
                        <SelectItem value="MEDIUM">Medium</SelectItem>
                        <SelectItem value="HIGH">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <CreateTaskDialog 
            projectId={project.id} 
            teamMembers={[project.owner, ...(project.teamMembers || [])]} 
          />
        </div>

        <DndContext id="project-board" onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-3 gap-6">
            <TaskColumn
              id={TaskStatus.OPEN}
              title="To Do"
              tasks={tasksByStatus[TaskStatus.OPEN]}
              teamMembers={[project.owner, ...(project.teamMembers || [])]}
              onStatusChange={handleStatusChange}
              onPriorityChange={handlePriorityChange}
              onTypeChange={handleTypeChange}
              onAssigneeChange={handleAssigneeChange}
              onSave={handleTaskUpdate}
            />
            <TaskColumn
              id={TaskStatus.IN_PROGRESS}
              title="In Progress"
              tasks={tasksByStatus[TaskStatus.IN_PROGRESS]}
              teamMembers={[project.owner, ...(project.teamMembers || [])]}
              onStatusChange={handleStatusChange}
              onPriorityChange={handlePriorityChange}
              onTypeChange={handleTypeChange}
              onAssigneeChange={handleAssigneeChange}
              onSave={handleTaskUpdate}
            />
            <TaskColumn
              id={TaskStatus.DONE}
              title="Done"
              tasks={tasksByStatus[TaskStatus.DONE]}
              teamMembers={[project.owner, ...(project.teamMembers || [])]}
              onStatusChange={handleStatusChange}
              onPriorityChange={handlePriorityChange}
              onTypeChange={handleTypeChange}
              onAssigneeChange={handleAssigneeChange}
              onSave={handleTaskUpdate}
            />
          </div>
        </DndContext>
      </div>
    </div>
  );
}

function getPriorityWeight(priority: TaskPriority): number {
  switch (priority) {
    case "HIGH":
      return 3;
    case "MEDIUM":
      return 2;
    case "LOW":
      return 1;
    default:
      return 0;
  }
}

function getStatusWeight(status: TaskStatus): number {
  switch (status) {
    case "DONE":
      return 3;
    case "IN_PROGRESS":
      return 2;
    case "OPEN":
      return 1;
    default:
      return 0;
  }
} 