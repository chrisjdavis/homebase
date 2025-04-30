"use client";

import { useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import { TaskStatus, TaskPriority, TaskType, TaskWithAssignee } from "@/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { TaskModal } from "./task-modal";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";

interface TaskCardProps {
  task: TaskWithAssignee;
  teamMembers: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
  }[];
  onSave: (updates: Partial<TaskWithAssignee>) => Promise<void>;
}

export function TaskCard({
  task,
  teamMembers,
  onSave,
}: TaskCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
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
        assigneeId: task.assigneeId,
      },
    },
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <>
      <Card
        ref={setNodeRef}
        style={style}
        className={cn(
          "cursor-move hover:shadow-md transition-shadow",
          isDragging && "opacity-50"
        )}
        id={`task-${task.id}`}
      >
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="space-y-1" {...attributes} {...listeners}>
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
              onClick={() => setIsModalOpen(true)}
              className="h-8 w-8"
            >
              <Eye className="h-4 w-4" />
            </Button>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <Badge variant="outline">{task.type}</Badge>
            <Badge
              variant="outline"
              className={cn(
                task.priority === TaskPriority.HIGH && "bg-red-100 text-red-700",
                task.priority === TaskPriority.MEDIUM && "bg-yellow-100 text-yellow-700",
                task.priority === TaskPriority.LOW && "bg-green-100 text-green-700"
              )}
            >
              {task.priority}
            </Badge>
          </div>
        </CardContent>
      </Card>
      <TaskModal
        task={task}
        teamMembers={teamMembers}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={onSave}
      />
    </>
  );
} 