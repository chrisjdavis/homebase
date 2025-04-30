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

export enum TaskStatus {
  OPEN = "OPEN",
  IN_PROGRESS = "IN_PROGRESS",
  DONE = "DONE"
}

export enum TaskPriority {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH"
}

export enum TaskType {
  BUG = "BUG",
  STORY = "STORY",
  TASK = "TASK"
} 