import { type Prisma } from "@prisma/client";

export interface DashboardActivity {
  id: string;
  type: 'commit' | 'task_created' | 'task_updated' | 'task_completed';
  title: string;
  description?: string;
  timestamp: string;
  user: {
    name: string | null;
    image: string | null;
  };
  project: {
    name: string;
  };
  metadata?: {
    commitUrl?: string;
    taskId?: string;
  };
}

export interface DashboardStats {
  activeProjects: number;
  completedTasks: number;
  openTasks: number;
  recentActivity: DashboardActivity[];
  /** Total commits across all user projects this week */
  totalCommitsThisWeek: number;
  /** Unique team members across all user projects */
  activeTeamMembers: number;
  /** For each project: { projectId, projectName, hasTodayRollup: boolean, pulseTime: string | null } */
  projectPulses: Array<{ projectId: string; projectName: string; hasTodayRollup: boolean; pulseTime: string | null }>;
  /** Number of projects with GitHub integration */
  connectedGitHubRepos: number;
  /** Number of outstanding team invitations */
  pendingInvitations: number;
}

export const taskStatuses = ["OPEN", "IN_PROGRESS", "DONE"] as const;
export const taskPriorities = ["LOW", "MEDIUM", "HIGH"] as const;
export const taskTypes = ["TASK", "BUG", "FEATURE", "IMPROVEMENT", "STORY"] as const;

export type TaskStatus = typeof taskStatuses[number];
export type TaskPriority = typeof taskPriorities[number];
export type TaskType = typeof taskTypes[number];

export interface User {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
}

export interface Task {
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
  assignee: User | null;
}

export type ProjectRole = "OWNER" | "ADMIN" | "MEMBER" | "VIEWER";
export type ProjectMemberStatus = "ACTIVE" | "INACTIVE" | "PENDING" | "BLOCKED";

export interface ProjectMember {
  id: string;
  userId: string;
  projectId: string;
  role: ProjectRole;
  status: ProjectMemberStatus;
  updatedAt: Date;
  canInviteMembers: boolean;
  canRemoveMembers: boolean;
  canUpdateProject: boolean;
  canDeleteProject: boolean;
  canManageTasks: boolean;
  canManageRoles: boolean;
  user: User;
}

export interface GitHubRepo {
  id: string;
  name: string;
  fullName: string;
  defaultBranch: string;
  integration: {
    id: string;
    installationId: number;
  };
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  status: string;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
  avatarUrl: string | null;
  owner: User;
  members: ProjectMember[];
  tasks: Task[];
  githubRepos?: GitHubRepo[];
  rollupTime?: string | null;
  pulseEnabled: boolean;
}

export interface ProjectWithOwner extends Project {
  owner: User;
}

export interface IssueWithAssignee extends Task {
  assignee: User | null;
}

export interface TaskWithAssignee extends Task {
  assignee: User | null;
}

export interface ProjectWithRollups extends ProjectWithOwner {
  dailyRollups: Array<{
    id: string;
    generatedAt: Date;
    summary: string;
    creator: User | null;
  }>;
} 