"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Calendar, GripVertical, Bug, BookOpen, ListTodo } from "lucide-react";
import { IssueWithAssignee, TaskPriority, TaskType } from "@/types";

interface TaskCardProps {
  task: IssueWithAssignee;
}

const priorityColors: Record<TaskPriority, string> = {
  LOW: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  MEDIUM: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  HIGH: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
};

const typeIcons: Record<TaskType, typeof Bug | typeof BookOpen | typeof ListTodo> = {
  BUG: Bug,
  STORY: BookOpen,
  TASK: ListTodo,
};

export function TaskCard({ task }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: task,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
  };

  const TypeIcon = task.type ? typeIcons[task.type as TaskType] : ListTodo;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-card rounded-lg p-4 shadow-sm border ${
        isDragging ? "opacity-50" : ""
      }`}
      {...attributes}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <TypeIcon className="h-4 w-4 text-muted-foreground" />
            <h4 className="font-medium">{task.title}</h4>
          </div>
          {task.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {task.description}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={priorityColors[task.priority as TaskPriority]}>
            {task.priority.toLowerCase()}
          </Badge>
          <div
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded"
          >
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        {task.assignee && (
          <Avatar className="h-6 w-6">
            <AvatarImage src={task.assignee.image || undefined} alt={task.assignee.name || ""} />
            <AvatarFallback>
              {task.assignee.name?.split(" ").map((n: string) => n[0]).join("")}
            </AvatarFallback>
          </Avatar>
        )}

        <div className="flex items-center gap-3 text-muted-foreground">
          {task.commentsCount !== undefined && (
            <div className="flex items-center gap-1 text-xs">
              <MessageSquare className="h-3 w-3" />
              {task.commentsCount}
            </div>
          )}
          {task.dueDate && (
            <div className="flex items-center gap-1 text-xs">
              <Calendar className="h-3 w-3" />
              {new Date(task.dueDate).toLocaleDateString()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 