"use client";

import { useDroppable } from "@dnd-kit/core";
import { TaskCard } from "./task-card";
import { TaskPriority, TaskType, TaskWithAssignee, TaskStatus } from "@/types";

interface TaskColumnProps {
  id: string;
  title: string;
  tasks: {
    id: string;
    shortId: string;
    title: string;
    description: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    type: TaskType;
    projectId: string;
    createdAt: Date;
    updatedAt: Date;
    dueDate: Date | null;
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
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onPriorityChange: (taskId: string, priority: TaskPriority) => void;
  onTypeChange: (taskId: string, type: TaskType) => void;
  onAssigneeChange: (taskId: string, userId: string | null) => void;
  onTaskUpdate: (taskId: string, updates: Partial<TaskWithAssignee>) => Promise<void>;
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
  onTaskUpdate,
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
              onSave={(updates) => onTaskUpdate(task.id, updates)}
            />
          ))}
        </div>
      </div>
    </div>
  );
} 