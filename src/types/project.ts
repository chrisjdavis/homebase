export interface User {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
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
  canManageRoles: boolean;
  user: User;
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
  assigneeId: string | null;
  createdAt: Date;
  updatedAt: Date;
  assignee: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
  } | null;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  status: string;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
  owner: User;
  members: ProjectMember[];
  tasks: Task[];
}

export type TaskStatus = "OPEN" | "IN_PROGRESS" | "DONE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";
export type TaskType = "FEATURE" | "BUG" | "IMPROVEMENT" | "TASK"; 