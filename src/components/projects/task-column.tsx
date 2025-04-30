"use client";

import { useDroppable } from "@dnd-kit/core";
import { TaskCard } from "./task-card";
import { TaskPriority, TaskType, TaskWithAssignee } from "@/types";

interface TaskColumnProps {
  id: string;
  title: string;
  tasks: {
    id: string;
    title: string;
    description: string | null;
    status: string;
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
  teamMembers: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
  }[];
  onStatusChange: (taskId: string, status: string) => void;
  onPriorityChange: (taskId: string, priority: TaskPriority) => void;
  onTypeChange: (taskId: string, type: TaskType) => void;
  onAssigneeChange: (taskId: string, userId: string | null) => void;
  onSave: (taskId: string, updates: Partial<TaskWithAssignee>) => Promise<void>;
}

export function TaskColumn({
  id,
  title,
  tasks,
  teamMembers,
  onStatusChange,
  onPriorityChange,
  onTypeChange,
  onAssigneeChange,
  onSave,
}: TaskColumnProps) {
  const { setNodeRef } = useDroppable({
    id,
    data: {
      type: "column",
      column: { id, title, tasks },
    },
  });

  return (
    <div
      ref={setNodeRef}
      className="w-full"
      id={`column-${id}`}
    >
      <div className="bg-background rounded-lg shadow-sm border h-full">
        <div className="p-4 border-b">
          <h3 className="font-semibold">{title}</h3>
        </div>
        <div className="p-4 space-y-4">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              teamMembers={teamMembers}
              onStatusChange={onStatusChange}
              onPriorityChange={onPriorityChange}
              onTypeChange={onTypeChange}
              onAssigneeChange={onAssigneeChange}
              onSave={(updates) => onSave(task.id, updates)}
            />
          ))}
        </div>
      </div>
    </div>
  );
} 