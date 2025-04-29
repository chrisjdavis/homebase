"use client";

import { useDraggable } from "@dnd-kit/core";
import { TaskStatus, TaskPriority, TaskType } from "@/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";

interface TaskCardProps {
  task: {
    id: string;
    title: string;
    description: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    type: TaskType;
    projectId: string;
    createdAt: Date;
    updatedAt: Date;
  };
}

export function TaskCard({ task }: TaskCardProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: {
      task,
    },
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  if (!mounted) {
    return (
      <Card className="rounded-lg border bg-card text-card-foreground shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <h4 className="font-medium">{task.title}</h4>
              {task.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {task.description}
                </p>
              )}
            </div>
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
    );
  }

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "cursor-move hover:shadow-md transition-shadow",
        isDragging && "opacity-50"
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h4 className="font-medium">{task.title}</h4>
            {task.description && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {task.description}
              </p>
            )}
          </div>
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
  );
} 