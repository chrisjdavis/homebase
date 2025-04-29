"use client";

import { useDroppable } from "@dnd-kit/core";
import { TaskStatus, TaskPriority, TaskType } from "@/types";
import { TaskCard } from "./task-card";

interface TaskColumnProps {
  title: string;
  status: TaskStatus;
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
  }[];
  onDrop?: (taskId: string, status: TaskStatus) => void;
}

export function TaskColumn({ title, status, tasks, onDrop }: TaskColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
    data: {
      status,
    },
  });

  return (
    <div
      ref={setNodeRef}
      className={`bg-muted/50 rounded-lg p-4 ${
        isOver ? "ring-2 ring-primary" : ""
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium">{title}</h3>
        <span className="text-xs text-muted-foreground">
          {tasks.length} tasks
        </span>
      </div>
      <div className="space-y-2">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </div>
    </div>
  );
} 