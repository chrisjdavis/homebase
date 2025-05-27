"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Sparkles } from "lucide-react";
import { TaskPriority, TaskStatus, TaskType } from "@/types";
import { toast } from "sonner";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import ReactDatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface Task {
  id: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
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
}

interface CreateTaskDialogProps {
  projectId: string;
  teamMembers: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
  }[];
  onTaskCreated?: () => void;
}

/**
 * CreateTaskDialog component for creating a new task, including title, description, status, priority, type, assignee, and due date.
 *
 * @param {CreateTaskDialogProps} props - The props for CreateTaskDialog.
 * @param {string} props.projectId - The project ID.
 * @param {Array} props.teamMembers - The list of team members for assignment.
 * @param {() => void} [props.onTaskCreated] - Optional callback when a task is created.
 * @returns {JSX.Element} The create task dialog UI.
 */
export function CreateTaskDialog({ projectId, teamMembers, onTaskCreated }: CreateTaskDialogProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dueDate, setDueDate] = useState<Date | null>(null);

  const resetForm = () => {
    if (formRef.current) {
      formRef.current.reset();
      setError(null);
    }
    setDueDate(null);
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    setOpen(newOpen);
  };

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const priority = formData.get("priority") as TaskPriority;
    const status = formData.get("status") as TaskStatus;
    const type = formData.get("type") as TaskType;
    const assigneeId = formData.get("assignee") as string;

    // Validate input
    if (!title.trim()) {
      setError("Title is required");
      setLoading(false);
      return;
    }

    if (title.length > 100) {
      setError("Title must be less than 100 characters");
      setLoading(false);
      return;
    }

    if (description && description.length > 1000) {
      setError("Description must be less than 1000 characters");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`/api/projects/${projectId}/tasks`, {
        method: "POST",
        credentials: 'include',
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          priority,
          status,
          type,
          assigneeId: assigneeId === "unassigned" ? null : assigneeId,
          dueDate: dueDate ? dueDate.toISOString() : null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create task");
      }

      const task = await response.json();

      resetForm();
      toast.success("Task created successfully");

      // Call the onTaskCreated callback if provided
      if (onTaskCreated) {
        onTaskCreated();
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to create task");
      toast.error(error instanceof Error ? error.message : "Failed to create task");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex gap-2">
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add New Task
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Task</DialogTitle>
          </DialogHeader>
          <form ref={formRef} onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="title" className="block text-sm font-medium">Title</label>
              <Input id="title" name="title" placeholder="Title" required maxLength={100} />
            </div>
            <div className="space-y-2">
              <label htmlFor="description" className="block text-sm font-medium">Description</label>
              <Textarea id="description" name="description" placeholder="Description (optional)" maxLength={1000} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="status" className="block text-sm font-medium">Status</label>
                <Select name="status" defaultValue="OPEN">
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="OPEN">Todo</SelectItem>
                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                    <SelectItem value="DONE">Done</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label htmlFor="priority" className="block text-sm font-medium">Priority</label>
                <Select name="priority" defaultValue="MEDIUM">
                  <SelectTrigger id="priority">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOW">Low</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HIGH">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="type" className="block text-sm font-medium">Type</label>
              <Select name="type" defaultValue="TASK">
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TASK">Task</SelectItem>
                  <SelectItem value="BUG">Bug</SelectItem>
                  <SelectItem value="FEATURE">Feature</SelectItem>
                  <SelectItem value="IMPROVEMENT">Improvement</SelectItem>
                  <SelectItem value="STORY">Story</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label htmlFor="assignee" className="block text-sm font-medium">Assignee</label>
              <Select name="assignee" defaultValue="unassigned">
                <SelectTrigger id="assignee">
                  <SelectValue placeholder="Unassigned" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {teamMembers?.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name || member.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label htmlFor="dueDate" className="block text-sm font-medium">Due Date</label>
              <ReactDatePicker
                id="dueDate"
                selected={dueDate}
                onChange={(date: Date | null) => setDueDate(date)}
                dateFormat="PPP"
                placeholderText="Pick a date"
                customInput={<Input className="w-full" />}
                isClearable
                autoComplete="off"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create Task"}
              </Button>
            </div>
            {error && <div className="text-red-500 text-sm mt-2">{error}</div>}
          </form>
        </DialogContent>
      </Dialog>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" onClick={() => router.push(`/projects/${projectId}/tasks/generate-from-docs`)}>
              <Sparkles className="h-4 w-4 mr-2 text-primary" />
              Generate from Docs
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <span>Generate tasks from Markdown documents using AI</span>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
} 