import { Issue, Project, Task, User } from "@prisma/client";

export type { User, Issue, Project, Task };

export interface DashboardActivity {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  createdAt: Date;
  user: {
    name: string | null;
  };
}

export interface DashboardStats {
  activeProjects: number;
  completedTasks: number;
  upcomingDeadlines: number;
  recentActivity: DashboardActivity[];
}

export type IssueWithAssignee = Issue & {
  assignee: User | null;
};

export type TaskWithAssignee = Task & {
  assignee: User | null;
  creator: User;
};

export type ProjectWithOwner = Project & {
  owner: User;
  issues: IssueWithAssignee[];
  tasks: TaskWithAssignee[];
  teamMembers: User[];
};

export const taskStatuses = ["OPEN", "IN_PROGRESS", "DONE"] as const;
export const taskPriorities = ["LOW", "MEDIUM", "HIGH"] as const;
export const taskTypes = ["BUG", "STORY", "TASK"] as const;

export type TaskStatus = typeof taskStatuses[number];
export type TaskPriority = typeof taskPriorities[number];
export type TaskType = typeof taskTypes[number]; 