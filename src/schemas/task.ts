import { z } from "zod";
import { taskStatuses, taskPriorities, taskTypes } from "@/types";

export const taskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().nullable(),
  status: z.enum(taskStatuses),
  priority: z.enum(taskPriorities),
  type: z.enum(taskTypes),
  assigneeId: z.union([z.literal("unassigned"), z.string()]).nullable(),
  dueDate: z.string().nullable().transform((val) => val ? new Date(val) : null),
}); 