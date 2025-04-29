import { Issue, Project, User } from "@prisma/client";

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

export type ProjectWithOwner = Project & {
  owner: User;
  issues: IssueWithAssignee[];
};

export type TaskStatus = "OPEN" | "IN_PROGRESS" | "DONE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";
export type TaskType = "BUG" | "STORY" | "TASK"; 