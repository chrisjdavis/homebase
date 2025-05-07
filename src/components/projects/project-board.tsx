"use client";

import { useState, useMemo } from "react";
import { DndContext, DragEndEvent, closestCenter, DragStartEvent, DragOverlay } from "@dnd-kit/core";
import { ProjectHeader } from "@/components/projects/project-header";
import { ProjectNavigation } from "@/components/projects/project-navigation";
import { TaskCard } from "./task-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Filter } from "lucide-react";
import type { ProjectWithOwner, IssueWithAssignee, TaskStatus, TaskPriority, TaskType, TaskWithAssignee, User, ProjectRole, ProjectMemberStatus } from "@/types";
import { taskStatuses, taskPriorities, taskTypes } from "@/types";
import { CreateTaskDialog } from "./create-task-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TaskColumn } from "./task-column";
import { toast } from "sonner";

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
    members: {
      user: {
        id: string;
        name: string | null;
        email: string;
        image: string | null;
      };
      role: ProjectRole;
      status: ProjectMemberStatus;
    }[];
  };
}

export function ProjectBoard({ project }: ProjectBoardProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("priority");
  const [filterDialogOpen, setFilterDialogOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "ALL">("ALL");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "ALL">("ALL");
  const [tasks, setTasks] = useState(project.tasks);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeTask, setActiveTask] = useState<TaskWithAssignee | null>(null);

  const handleTaskCreated = async (task: TaskWithAssignee) => {
    console.log("[ProjectBoard] Task created callback received:", task);
    try {
      // Update local state immediately with the new task
      setTasks((prevTasks: typeof project.tasks) => [...prevTasks, task]);
      toast.success("Task created successfully");
    } catch (error) {
      console.error("[ProjectBoard] Failed to update tasks after creation:", error);
      toast.error("Failed to update tasks");
    }
  };

  const fetchTasks = async () => {
    try {
      console.log("[ProjectBoard] Fetching tasks for project:", project.id);
      const response = await fetch(`/api/projects/${project.id}/tasks`, {
        credentials: 'include'
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch tasks: ${response.statusText}`);
      }
      const data = await response.json();
      console.log("[ProjectBoard] Fetched tasks response:", data);
      return data;
    } catch (error) {
      console.error("[ProjectBoard] Failed to fetch tasks:", error);
      toast.error("Failed to fetch tasks");
      return [];
    }
  };

  const filteredAndSortedTasks = useMemo(() => {
    console.log("[ProjectBoard] Current tasks state:", tasks);
    let filteredTasks = tasks;

    // Apply search filter
    if (searchQuery) {
      console.log("[ProjectBoard] Applying search filter:", searchQuery);
      filteredTasks = filteredTasks.filter((task: typeof project.tasks[0]) =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      console.log("[ProjectBoard] Tasks after search filter:", filteredTasks);
    }

    // Apply status filter
    if (statusFilter !== "ALL") {
      console.log("[ProjectBoard] Applying status filter:", statusFilter);
      filteredTasks = filteredTasks.filter((task: typeof project.tasks[0]) => task.status === statusFilter);
      console.log("[ProjectBoard] Tasks after status filter:", filteredTasks);
    }

    // Apply priority filter
    if (priorityFilter !== "ALL") {
      console.log("[ProjectBoard] Applying priority filter:", priorityFilter);
      filteredTasks = filteredTasks.filter((task: typeof project.tasks[0]) => task.priority === priorityFilter);
      console.log("[ProjectBoard] Tasks after priority filter:", filteredTasks);
    }

    // Sort tasks
    const sortedTasks = [...filteredTasks].sort((a, b) => {
      switch (sortBy) {
        case "priority":
          return getPriorityWeight(b.priority) - getPriorityWeight(a.priority);
        case "status":
          return getStatusWeight(b.status) - getStatusWeight(a.status);
        default:
          return 0;
      }
    });
    console.log("[ProjectBoard] Final sorted tasks:", sortedTasks);
    return sortedTasks;
  }, [tasks, searchQuery, sortBy, statusFilter, priorityFilter, project]);

  const getDisplayStatus = (apiStatus: TaskStatus): string => {
    if (apiStatus === "OPEN") return "TODO";
    return apiStatus;
  };

  const getApiStatus = (displayStatus: string): TaskStatus => {
    if (displayStatus === "TODO") return "OPEN";
    return displayStatus as TaskStatus;
  };

  const tasksByStatus = useMemo(() => {
    console.log("[ProjectBoard] Creating tasksByStatus from filtered tasks:", filteredAndSortedTasks);
    const result = {
      "TODO": [],
      "IN_PROGRESS": [],
      "DONE": []
    } as Record<string, typeof project.tasks[0][]>;
    
    filteredAndSortedTasks.forEach((task: typeof project.tasks[0]) => {
      // For display purposes, treat OPEN as TODO
      const column = task.status === "OPEN" ? "TODO" : task.status;
      if (result[column]) {
        result[column].push(task);
      }
    });
    
    console.log("[ProjectBoard] Final tasksByStatus:", result);
    return result;
  }, [filteredAndSortedTasks, project]);

  function handleDragStart(event: DragStartEvent) {
    const { active } = event;
    const taskData = active.data.current;
    
    if (taskData?.type === "task") {
      setActiveId(active.id as string);
      const task = tasks.find((t: TaskWithAssignee) => t.id === active.id);
      if (task) {
        setActiveTask(task);
      }
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    
    setActiveId(null);
    setActiveTask(null);

    if (!over) return;

    const taskData = active.data.current;
    if (!taskData || taskData.type !== "task") {
      console.error("[ProjectBoard] Invalid drag data:", taskData);
      return;
    }

    const taskId = taskData.task.id;
    const newColumn = over.id as string;
    const currentColumn = taskData.task.status === "OPEN" ? "TODO" : taskData.task.status;
    
    console.log("[ProjectBoard] Drag end:", {
      taskId,
      currentColumn,
      newColumn
    });

    // Only update if moving to a different column
    if (currentColumn !== newColumn) {
      handleStatusChange(taskId, newColumn);
    }
  }

  async function handleStatusChange(taskId: string, newColumn: string) {
    type TaskType = typeof project.tasks[0];
    let savedTask: TaskType | undefined;

    try {
      // Find the task we're updating
      const taskToUpdate = tasks.find((t: TaskType) => t.id === taskId);
      if (!taskToUpdate) {
        console.error("[ProjectBoard] Task not found:", taskId);
        return;
      }

      // Save the current state
      savedTask = { ...taskToUpdate };

      // Convert column name to API status
      const newStatus = getApiStatus(newColumn);

      console.log("[ProjectBoard] Updating task:", {
        taskId,
        oldStatus: taskToUpdate.status,
        newStatus,
        oldColumn: getDisplayStatus(taskToUpdate.status),
        newColumn
      });

      // Update local state immediately
      const updatedTasks = tasks.map((task: TaskType) =>
        task.id === taskId ? { ...task, status: newStatus } : task
      );
      setTasks(updatedTasks);

      // Send update to server
      const response = await fetch(`/api/projects/${project.id}/tasks/${taskId}`, {
        method: "PATCH",
        credentials: 'include',
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        console.error("[ProjectBoard] Server response:", {
          status: response.status,
          statusText: response.statusText,
          error: errorData
        });
        throw new Error(errorData.message || `Failed to update task status: ${response.statusText}`);
      }

      const updatedTask = await response.json();
      console.log("[ProjectBoard] Task updated successfully:", updatedTask);
      toast.success("Task status updated");
    } catch (error) {
      console.error("[ProjectBoard] Failed to update task status:", error);
      
      // Restore the previous state if we have it
      if (savedTask) {
        const revertedTasks = tasks.map((task: TaskType) =>
          task.id === taskId ? savedTask! : task
        );
        setTasks(revertedTasks);
      }
      
      toast.error(error instanceof Error ? error.message : "Failed to update task status");
    }
  }

  async function handlePriorityChange(taskId: string, priority: TaskPriority) {
    try {
      const response = await fetch(`/api/projects/${project.id}/tasks/${taskId}`, {
        method: "PATCH",
        credentials: 'include',
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ priority }),
      });

      if (!response.ok) {
        throw new Error("Failed to update task priority");
      }

      // Update local state instead of reloading
      const updatedTasks = await fetchTasks();
      setTasks(updatedTasks);
      toast.success("Task priority updated");
    } catch (error) {
      console.error("Failed to update task priority:", error);
      toast.error("Failed to update task priority");
    }
  }

  async function handleTypeChange(taskId: string, type: TaskType) {
    try {
      const response = await fetch(`/api/projects/${project.id}/tasks/${taskId}`, {
        method: "PATCH",
        credentials: 'include',
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ type }),
      });

      if (!response.ok) {
        throw new Error("Failed to update task type");
      }

      // Update local state instead of reloading
      const updatedTasks = await fetchTasks();
      setTasks(updatedTasks);
      toast.success("Task type updated");
    } catch (error) {
      console.error("Failed to update task type:", error);
      toast.error("Failed to update task type");
    }
  }

  async function handleAssigneeChange(taskId: string, userId: string | null) {
    try {
      const response = await fetch(`/api/projects/${project.id}/tasks/${taskId}/assign`, {
        method: userId ? "POST" : "DELETE",
        credentials: 'include',
        headers: {
          "Content-Type": "application/json",
        },
        body: userId ? JSON.stringify({ assigneeId: userId }) : undefined,
      });

      if (!response.ok) {
        throw new Error("Failed to update task assignment");
      }

      // Update local state instead of reloading
      const updatedTasks = await fetchTasks();
      setTasks(updatedTasks);
      toast.success("Task assignment updated");
    } catch (error) {
      console.error("Failed to update task assignment:", error);
      toast.error("Failed to update task assignment");
    }
  }

  async function handleTaskUpdate(taskId: string, updates: Partial<TaskWithAssignee>) {
    try {
      // Validate updates
      if (updates.title && updates.title.length > 100) {
        toast.error("Title must be less than 100 characters");
        return;
      }

      if (updates.description && updates.description.length > 1000) {
        toast.error("Description must be less than 1000 characters");
        return;
      }

      const response = await fetch(`/api/projects/${project.id}/tasks/${taskId}`, {
        method: "PATCH",
        credentials: 'include',
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update task");
      }

      // Update local state instead of reloading
      const updatedTasks = await fetchTasks();
      setTasks(updatedTasks);
      toast.success("Task updated successfully");
    } catch (error) {
      console.error("Failed to update task:", error);
      toast.error(error instanceof Error ? error.message : "Failed to update task");
    }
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
      case "OPEN":
        return 1;
      case "IN_PROGRESS":
        return 2;
      case "DONE":
        return 3;
      default:
        return 0;
    }
  }

  const getColumnTitle = (status: string): string => {
    switch (status) {
      case "TODO":
        return "To Do";
      case "IN_PROGRESS":
        return "In Progress";
      case "DONE":
        return "Done";
      default:
        return status;
    }
  };

  return (
    <div className="space-y-6">
      <ProjectHeader project={project} />
      <ProjectNavigation projectId={project.id} />
      <div className="space-y-4">
        <div className="flex items-center justify-between">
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
                  Filters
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
                      onValueChange={(value) => setStatusFilter(value as TaskStatus | "ALL")}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">All</SelectItem>
                        <SelectItem value="OPEN">To Do</SelectItem>
                        <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                        <SelectItem value="DONE">Done</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Priority</label>
                    <Select
                      value={priorityFilter}
                      onValueChange={(value) => setPriorityFilter(value as TaskPriority | "ALL")}
                    >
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
          </div>
          <CreateTaskDialog
            projectId={project.id}
            teamMembers={project.members.map((member: { user: User }) => member.user)}
            onTaskCreated={handleTaskCreated}
          />
        </div>

        <DndContext
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          collisionDetection={closestCenter}
        >
          <div className="grid grid-cols-3 gap-4">
            {Object.entries(tasksByStatus).map(([status, columnTasks]) => (
              <TaskColumn
                key={status}
                id={status}
                title={getColumnTitle(status)}
                tasks={columnTasks}
                teamMembers={project.members.map((member: { user: User }) => member.user)}
                onStatusChange={handleStatusChange}
                onPriorityChange={handlePriorityChange}
                onTypeChange={handleTypeChange}
                onAssigneeChange={handleAssigneeChange}
                onTaskUpdate={handleTaskUpdate}
              />
            ))}
          </div>
          <DragOverlay>
            {activeId && activeTask ? (
              <TaskCard
                task={activeTask}
                teamMembers={project.members.map((member: { user: User }) => member.user)}
                onStatusChange={handleStatusChange}
                onPriorityChange={handlePriorityChange}
                onTypeChange={handleTypeChange}
                onAssigneeChange={handleAssigneeChange}
                onSave={updates => handleTaskUpdate(activeTask.id, updates)}
              />
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
} 