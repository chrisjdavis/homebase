"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Edit, MessageSquare } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { TaskEditDialog } from "./task-edit-dialog";
import { toast } from "sonner";
import type { Task, Project, User } from "@/types";

interface Comment {
  id: string;
  content: string;
  createdAt: Date;
  author: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
  };
}

interface TaskDetailsProps {
  task: Task;
  project: Project;
}

export function TaskDetails({ task, project }: TaskDetailsProps) {
  const router = useRouter();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [comments, setComments] = useState<Comment[]>([]);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const handleTaskUpdate = async (updatedTask: Task) => {
    router.refresh();
    toast.success("Task updated successfully");
  };

  const handleSubmitComment = async () => {
    if (!newComment.trim()) return;

    setIsSubmittingComment(true);
    try {
      const response = await fetch(`/api/projects/${project.id}/tasks/${task.id}/comments`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: newComment }),
      });

      if (!response.ok) {
        throw new Error("Failed to add comment");
      }

      const comment = await response.json();
      setComments(prev => [...prev, comment]);
      setNewComment("");
      toast.success("Comment added");
    } catch (error) {
      toast.error("Failed to add comment");
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "HIGH":
        return "bg-red-500";
      case "MEDIUM":
        return "bg-yellow-500";
      case "LOW":
        return "bg-green-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "OPEN":
        return "bg-blue-500";
      case "IN_PROGRESS":
        return "bg-yellow-500";
      case "DONE":
        return "bg-green-500";
      default:
        return "bg-gray-500";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "BUG":
        return "bg-red-500";
      case "FEATURE":
        return "bg-blue-500";
      case "IMPROVEMENT":
        return "bg-green-500";
      case "TASK":
        return "bg-gray-500";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <div className="space-y-8">
      <Card className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-4">
            <div className="space-y-2">
              <h1 className="text-2xl font-bold">{task.title}</h1>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className={getTypeColor(task.type)}>
                  {task.type}
                </Badge>
                <Badge variant="secondary" className={getPriorityColor(task.priority)}>
                  {task.priority}
                </Badge>
                <Badge variant="secondary" className={getStatusColor(task.status)}>
                  {task.status === "OPEN" ? "TODO" : task.status}
                </Badge>
              </div>
            </div>
            <p className="text-muted-foreground whitespace-pre-wrap">{task.description}</p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Assignee:</span>
                {task.assignee ? (
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={task.assignee.image || undefined} />
                      <AvatarFallback>{task.assignee.name?.[0] || task.assignee.email[0]}</AvatarFallback>
                    </Avatar>
                    <span>{task.assignee.name || task.assignee.email}</span>
                  </div>
                ) : (
                  <span className="text-muted-foreground">Unassigned</span>
                )}
              </div>
              <span className="text-sm text-muted-foreground">
                Created {formatDistanceToNow(new Date(task.createdAt))} ago
              </span>
            </div>
          </div>
          <Button variant="outline" size="icon" onClick={() => setIsEditDialogOpen(true)}>
            <Edit className="h-4 w-4" />
          </Button>
        </div>
      </Card>

      <Card className="p-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            <h2 className="text-lg font-semibold">Comments</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex gap-4">
              <Textarea
                placeholder="Add a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="flex-1"
              />
              <Button
                onClick={handleSubmitComment}
                disabled={!newComment.trim() || isSubmittingComment}
              >
                {isSubmittingComment ? "Adding..." : "Add Comment"}
              </Button>
            </div>

            <div className="space-y-4">
              {comments.map((comment) => (
                <Card key={comment.id} className="p-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={comment.author.image || undefined} />
                        <AvatarFallback>
                          {comment.author.name?.[0] || comment.author.email[0]}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">
                        {comment.author.name || comment.author.email}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(comment.createdAt))} ago
                      </span>
                    </div>
                    <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <TaskEditDialog
        task={task}
        project={project}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        onTaskUpdated={handleTaskUpdate}
      />
    </div>
  );
} 