"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { TaskPriority, TaskStatus, TaskType } from "@/types";
import { format } from "date-fns";
import { ArrowLeft, Pencil, MessageSquare, Clock, Flag, Tag } from "lucide-react";
import { TaskEditForm } from "./task-edit-form";
import { toast } from "sonner";
import Link from "next/link";

interface TaskViewProps {
  task: {
    id: string;
    title: string;
    description: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    type: TaskType;
    createdAt: Date;
    updatedAt: Date;
    assignee: {
      id: string;
      name: string | null;
      email: string;
      image: string | null;
    } | null;
    creator: {
      id: string;
      name: string | null;
      email: string;
      image: string | null;
    };
    project: {
      id: string;
      name: string;
      ownerId: string;
      teamMembers: {
        id: string;
        name: string | null;
        email: string;
        image: string | null;
      }[];
    };
    comments?: {
      id: string;
      content: string;
      createdAt: Date;
      user: {
        id: string;
        name: string | null;
        email: string;
        image: string | null;
      };
    }[];
  };
  currentUserId: string;
}

export function TaskView({ task, currentUserId }: TaskViewProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [comment, setComment] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setIsSubmittingComment(true);
    try {
      const response = await fetch(`/api/tasks/${task.id}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: comment }),
      });

      if (!response.ok) {
        throw new Error("Failed to add comment");
      }

      setComment("");
      router.refresh();
      toast.success("Comment added");
    } catch (error) {
      console.error("Failed to add comment:", error);
      toast.error("Failed to add comment");
    } finally {
      setIsSubmittingComment(false);
    }
  };

  if (isEditing) {
    return (
      <TaskEditForm
        task={task}
        onCancel={() => setIsEditing(false)}
        onSave={() => {
          setIsEditing(false);
          router.refresh();
        }}
      />
    );
  }

  return (
    <div>
      {/* Breadcrumb */}
      <div className="mb-6">
        <Link 
          href={`/projects/${task.project.id}`}
          className="flex items-center text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to {task.project.name}
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="outline" className="capitalize">
                  {task.type.toLowerCase()}
                </Badge>
                <Badge variant="outline" className="capitalize">
                  {task.status.toLowerCase()}
                </Badge>
              </div>
              <h1 className="text-2xl font-bold">{task.title}</h1>
            </div>
            <Button onClick={() => setIsEditing(true)}>
              <Pencil className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </div>

          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{task.description || "No description provided"}</p>
            </CardContent>
          </Card>

          {/* Comments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Comments
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <form onSubmit={handleCommentSubmit} className="space-y-2">
                <Textarea
                  placeholder="Add a comment..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
                <Button type="submit" disabled={isSubmittingComment}>
                  Add Comment
                </Button>
              </form>

              <div className="space-y-4">
                {task.comments?.map((comment) => (
                  <div key={comment.id} className="flex gap-3 pt-3">
                    <Avatar>
                      <AvatarImage src={comment.user.image || undefined} />
                      <AvatarFallback>
                        {comment.user.name?.[0] || comment.user.email[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {comment.user.name || comment.user.email}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {format(comment.createdAt, "MMM d, yyyy")}
                        </span>
                      </div>
                      <p className="mt-1">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Card */}
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Flag className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Priority</span>
                  <Badge variant="outline" className="ml-auto capitalize">
                    {task.priority.toLowerCase()}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Type</span>
                  <Badge variant="outline" className="ml-auto capitalize">
                    {task.type.toLowerCase()}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Created</span>
                  <span className="ml-auto text-sm">
                    {format(task.createdAt, "MMM d, yyyy")}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* People Card */}
          <Card>
            <CardHeader>
              <CardTitle>People</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Assignee</h3>
                {task.assignee ? (
                  <div className="flex items-center gap-2">
                    <Avatar>
                      <AvatarImage src={task.assignee.image || undefined} />
                      <AvatarFallback>
                        {task.assignee.name?.[0] || task.assignee.email[0]}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium">
                      {task.assignee.name || task.assignee.email}
                    </span>
                  </div>
                ) : (
                  <p className="text-muted-foreground">Unassigned</p>
                )}
              </div>

              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Creator</h3>
                <div className="flex items-center gap-2">
                  <Avatar>
                    <AvatarImage src={task.creator.image || undefined} />
                    <AvatarFallback>
                      {task.creator.name?.[0] || task.creator.email[0]}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium">
                    {task.creator.name || task.creator.email}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
} 