import { prisma } from "@/lib/prisma";
import { Project, User, Role } from "@/prisma/client";
import { z } from "zod";
import { APIError, ValidationError, NotFoundError, ForbiddenError, InternalError } from "@/lib/errors";

// Types
interface ProjectMember {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  projectId: string;
  userId: string;
  role: Role;
}

// Validation schemas
const createProjectSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  ownerId: z.string(),
});

const updateProjectSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  status: z.enum(["active", "archived"]).optional(),
});

// Types
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

export class ProjectService {
  /**
   * Creates a new project
   */
  static async createProject(input: CreateProjectInput): Promise<Project> {
    try {
      const validatedInput = createProjectSchema.parse(input);
      
      // Create project first
      const project = await prisma.project.create({
        data: {
          name: validatedInput.name,
          description: validatedInput.description,
          ownerId: validatedInput.ownerId,
        },
      });

      // Then create the project member
      await prisma.$transaction([
        prisma.projectMember.create({
          data: {
            projectId: project.id,
            userId: validatedInput.ownerId,
            role: Role.OWNER,
          },
        }),
      ]);

      return project;
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new ValidationError("Invalid project data", error);
      }
      throw new InternalError("Failed to create project", error);
    }
  }

  /**
   * Updates an existing project
   */
  static async updateProject(
    projectId: string,
    input: UpdateProjectInput,
    userId: string
  ): Promise<Project> {
    try {
      const validatedInput = updateProjectSchema.parse(input);
      
      // Check if user has permission to update project
      const project = await this.getProjectWithMembers(projectId);
      if (!project) {
        throw new NotFoundError("Project not found");
      }

      const isOwner = project.ownerId === userId;
      const isAdmin = project.members.some(
        (member: ProjectMember) => member.userId === userId && member.role === Role.ADMIN
      );

      if (!isOwner && !isAdmin) {
        throw new ForbiddenError("You don't have permission to update this project");
      }

      return await prisma.project.update({
        where: { id: projectId },
        data: validatedInput,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new ValidationError("Invalid project data", error);
      }
      if (error instanceof APIError) throw error;
      throw new InternalError("Failed to update project", error);
    }
  }

  /**
   * Gets a project with its members
   */
  static async getProjectWithMembers(projectId: string) {
    return await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        members: true,
      },
    });
  }

  /**
   * Gets all projects for a user
   */
  static async getUserProjects(userId: string): Promise<Project[]> {
    try {
      const projects = await prisma.project.findMany({
        where: {
          OR: [
            { ownerId: userId },
            {
              projectMembers: {
                some: {
                  userId: userId,
                },
              },
            },
          ],
        },
        include: {
          projectMembers: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  image: true,
                },
              },
            },
          },
        },
      });

      // Transform the data to match the frontend's expected structure
      return projects.map(project => ({
        ...project,
        status: project.status as "active" | "completed" | "archived",
        createdAt: project.createdAt.toISOString(),
        updatedAt: project.updatedAt.toISOString(),
      }));
    } catch (error) {
      console.error("Error in getUserProjects:", error);
      throw new InternalError("Failed to fetch user projects", error);
    }
  }

  /**
   * Deletes a project
   */
  static async deleteProject(projectId: string, userId: string): Promise<void> {
    try {
      const project = await this.getProjectWithMembers(projectId);
      if (!project) {
        throw new NotFoundError("Project not found");
      }

      if (project.ownerId !== userId) {
        throw new ForbiddenError("Only the project owner can delete the project");
      }

      await prisma.project.delete({
        where: { id: projectId },
      });
    } catch (error) {
      if (error instanceof APIError) throw error;
      throw new InternalError("Failed to delete project", error);
    }
  }
} 