"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDraggable } from "@dnd-kit/core";
import type { TaskStatus, TaskPriority, TaskType, TaskWithAssignee } from "@/types";
import { taskStatuses, taskPriorities, taskTypes } from "@/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye, GripVertical } from "lucide-react";
import { TaskTypeIcon } from "@/components/projects/health/TaskTypeIcon";

interface TaskCardProps {
  task: TaskWithAssignee;
  teamMembers: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
  }[];
  onStatusChange?: (taskId: string, status: string) => void;
  onPriorityChange?: (taskId: string, priority: TaskPriority) => void;
  onTypeChange?: (taskId: string, type: TaskType) => void;
  onAssigneeChange?: (taskId: string, userId: string | null) => void;
  onSave: (updates: Partial<TaskWithAssignee>) => Promise<void>;
}

export function TaskCard({
  task,
  teamMembers,
  onSave,
}: TaskCardProps) {
  const router = useRouter();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: {
      type: "task",
      task: {
        id: task.id,
        title: task.title,
        status: task.status,
        priority: task.priority,
        type: task.type,
        projectId: task.projectId,
        assigneeId: task.assignee?.id || null,
      },
    }
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={cn(
        "group relative hover:shadow-md transition-shadow",
        isDragging && "opacity-50"
      )}
      id={`task-${task.id}`}
    >
      <div
        {...attributes}
        {...listeners}
        className="absolute left-2 top-1/2 -translate-y-1/2 cursor-move opacity-0 group-hover:opacity-100 transition-opacity"
        aria-describedby={`task-${task.id}-description`}
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>
      <CardContent className="pl-8 pr-4 py-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h4 className="font-medium">{task.title}</h4>
            {task.description && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {task.description}
              </p>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push(`/projects/${task.projectId}/tasks/${task.id}`)}
            className="h-8 w-8"
          >
            <Eye className="h-4 w-4" />
          </Button>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <TaskTypeIcon type={task.type} />
          <Badge
            variant="outline"
            className={cn(
              task.priority === "HIGH" && "bg-red-100 text-red-700",
              task.priority === "MEDIUM" && "bg-yellow-100 text-yellow-700",
              task.priority === "LOW" && "bg-green-100 text-green-700"
            )}
          >
            {task.priority}
          </Badge>
          <Badge
            variant="outline"
            className={cn(
              task.status === "OPEN" && "bg-gray-200 text-gray-700",
              task.status === "IN_PROGRESS" && "bg-blue-200 text-blue-700",
              task.status === "DONE" && "bg-green-200 text-green-700"
            )}
          >
            {task.status === "OPEN"
              ? "To Do"
              : task.status === "IN_PROGRESS"
              ? "In Progress"
              : task.status === "DONE"
              ? "Done"
              : task.status}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
} 