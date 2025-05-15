"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Edit, MessageSquare, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { TaskEditDialog } from "./task-edit-dialog";
import { toast } from "sonner";
import type { Task, Project, User } from "@/types";
import { TaskTypeIcon } from "@/components/projects/health/TaskTypeIcon";
import ReactMarkdown from "react-markdown";
import { Dialog } from "@/components/ui/dialog";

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

interface TaskCommit {
  id: string;
  taskId: string;
  commitSha: string;
  message: string;
  url: string;
  author: string;
  createdAt: string;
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
  const [markdownHelpOpen, setMarkdownHelpOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [isTextareaFocused, setIsTextareaFocused] = useState(false);
  const [activeTab, setActiveTab] = useState<'comments' | 'commits'>('comments');
  const [commits, setCommits] = useState<TaskCommit[]>([]);
  const [commitsLoading, setCommitsLoading] = useState(false);
  const [commitsError, setCommitsError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function fetchComments() {
      const response = await fetch(`/api/projects/${project.id}/tasks/${task.id}/comments`);
      if (response.ok) {
        const data = await response.json();
        setComments(data);
      }
    }
    fetchComments();
  }, [project.id, task.id]);

  useEffect(() => {
    if (activeTab === 'commits') {
      setCommitsLoading(true);
      setCommitsError(null);
      fetch(`/api/projects/${project.id}/tasks/${task.id}/commits`)
        .then(res => res.ok ? res.json() : Promise.reject('Failed to fetch commits'))
        .then(data => setCommits(data))
        .catch(err => setCommitsError(typeof err === 'string' ? err : 'Failed to fetch commits'))
        .finally(() => setCommitsLoading(false));
    }
  }, [activeTab, project.id, task.id]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [newComment]);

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
        return "bg-gray-200 text-gray-700";
      case "IN_PROGRESS":
        return "bg-blue-200 text-blue-700";
      case "DONE":
        return "bg-green-200 text-green-700";
      default:
        return "bg-gray-200 text-gray-700";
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
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {/* Left Column */}
      <div className="md:col-span-2 space-y-8">
        <div>
          <div className="flex items-start justify-between">
            <div className="space-y-4 w-full">
              <div className="space-y-2">
                <h1 className="text-2xl font-bold">{task.title}</h1>
              </div>
              <p className="text-muted-foreground whitespace-pre-wrap">{task.description}</p>
              <div className="flex items-center bg-white/5 p-4 rounded-md gap-4">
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
        </div>
        <div>
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare className="h-5 w-5" />
            <h2 className="text-lg font-semibold">Comments</h2>
          </div>
          <div>
            {/* Tabbed interface for Comments and Commits */}
            <div className="flex gap-2 mb-4">
              <button
                className={`px-4 py-2 font-semibold border-b-2 transition-colors duration-150 ${activeTab === 'comments' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-blue-600'}`}
                onClick={() => setActiveTab('comments')}
              >
                Comments
              </button>
              <button
                className={`px-4 py-2 font-semibold border-b-2 transition-colors duration-150 ${activeTab === 'commits' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-blue-600'}`}
                onClick={() => setActiveTab('commits')}
              >
                Commits
              </button>
            </div>
            {/* Tab content */}
            {activeTab === 'comments' ? (
              <div className="space-y-4">
                <div className="flex flex-col gap-2">
                  <Textarea
                    ref={textareaRef}
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onFocus={() => setIsTextareaFocused(true)}
                    onBlur={() => setIsTextareaFocused(false)}
                    style={{ overflow: 'hidden' }}
                  />
                  <div className="flex items-center gap-2 mt-1">
                    {(isTextareaFocused || newComment.trim()) && (
                      <button
                        type="button"
                        className="text-xs text-blue-600 underline cursor-pointer"
                        onClick={() => setMarkdownHelpOpen(true)}
                      >
                        Markdown supported
                      </button>
                    )}
                  </div>
                  {(isTextareaFocused || newComment.trim()) && (
                    <Button
                      className="mt-2 mb-8 self-start"
                      onClick={handleSubmitComment}
                      disabled={!newComment.trim() || isSubmittingComment}
                    >
                      {isSubmittingComment ? "Adding..." : "Add Comment"}
                    </Button>
                  )}
                </div>
                <div className="space-y-4 mt-5">
                  {comments.map((comment) => (
                    <div key={comment.id} className="p-4 bg-white/5 rounded-md">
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
                        <div className="prose-comment text-md">
                          <ReactMarkdown>{comment.content}</ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4 mt-5">
                {commitsLoading ? (
                  <div className="flex items-center justify-center h-24">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : commitsError ? (
                  <div className="text-red-500 text-center">{commitsError}</div>
                ) : commits.length === 0 ? (
                  <div className="p-4 bg-white/5 rounded-md text-muted-foreground text-center">
                    Commits linked to this task will appear here.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {commits.map((commit) => (
                      <div
                        key={commit.commitSha}
                        className="group border border-border bg-card/80 rounded-lg p-5 transition-shadow hover:shadow-lg flex flex-col gap-2"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <a
                              href={commit.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-primary hover:underline break-words"
                            >
                              {commit.message}
                            </a>
                            <div className="text-xs text-muted-foreground mt-1 truncate">
                              <span className="font-mono text-xs text-accent-foreground/80">{commit.commitSha.slice(0, 7)}</span>
                              <span className="mx-2">•</span>
                              {commit.author}
                              <span className="mx-2">•</span>
                              {new Date(commit.createdAt).toLocaleString()}
                            </div>
                          </div>
                          <a
                            href={commit.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-medium text-blue-500 underline opacity-80 group-hover:opacity-100 ml-2 whitespace-nowrap"
                          >
                            View
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            <Dialog open={markdownHelpOpen} onOpenChange={setMarkdownHelpOpen}>
              {markdownHelpOpen && (
                <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-90">
                  <div className="rounded-lg p-6 max-w-md w-full bg-black text-white border border-gray-700 shadow-lg">
                    <h3 className="text-lg font-semibold mb-2">Markdown Supported</h3>
                    <ul className="text-sm list-disc pl-5 mb-4">
                      <li><code>**bold**</code> → <b>bold</b></li>
                      <li><code>*italic*</code> → <i>italic</i></li>
                      <li><code>`code`</code> → <code>code</code></li>
                      <li><code>[link](https://example.com)</code> → <a href="https://example.com" className="underline text-blue-400">link</a></li>
                      <li><code>- List item</code> → List item</li>
                    </ul>
                    <Button onClick={() => setMarkdownHelpOpen(false)} className="mt-2 bg-white text-black hover:bg-gray-200">Close</Button>
                  </div>
                </div>
              )}
            </Dialog>
          </div>
        </div>
      </div>

      {/* Right Column */}
      <div className="space-y-8">
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Task Details</h2>
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground mr-1">Type:</span>
              <TaskTypeIcon type={task.type} showTooltip={false} />
              <span className="capitalize">{task.type.toLowerCase()}</span>
            </div>
            {task.shortId && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Reference ID:</span>
                <span className="ml-2 font-mono">{task.shortId}</span>
                <button
                  type="button"
                  className="text-sm text-blue-600 font-semibold ml-1"
                  onClick={async () => {
                    await navigator.clipboard.writeText(task.shortId);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1200);
                  }}
                  aria-label="Copy Reference ID"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            )}
            <div className="mt-2">
              <span className="text-sm text-muted-foreground">Status:</span>
              <Badge variant="secondary" className={getStatusColor(task.status) + " ml-2"}>
                {task.status === "OPEN"
                  ? "To Do"
                  : task.status === "IN_PROGRESS"
                  ? "In Progress"
                  : task.status === "DONE"
                  ? "Done"
                  : task.status}
              </Badge>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Priority:</span>
              <Badge variant="secondary" className={getPriorityColor(task.priority) + " ml-2"}>{task.priority}</Badge>
            </div>
            <div className="mt-2">
              <span className="text-sm text-muted-foreground">Due Date:</span>
              <span className="ml-2">{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}</span>
            </div>
          </div>
        </Card>
      </div>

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