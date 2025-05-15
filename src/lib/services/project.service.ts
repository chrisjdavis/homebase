import { prisma } from "@/lib/prisma";
import type { Project, ProjectRole, ProjectMemberStatus } from "@/types";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { APIError, ValidationError, NotFoundError, ForbiddenError, InternalError } from "@/lib/errors";

// Types
// Use ProjectMemberStatus as a type for status
// Use ProjectRole as a type for role

type ProjectInclude = {
  owner: {
    select: {
      id: true;
      name: true;
      email: true;
      image: true;
    };
  };
  members: {
    where: {
      status: ProjectMemberStatus;
    };
    include: {
      user: {
        select: {
          id: true;
          name: true;
          email: true;
          image: true;
        };
      };
    };
  };
  tasks: {
    include: {
      assignee: {
        select: {
          id: true;
          name: true;
          email: true;
          image: true;
        };
      };
      creator: {
        select: {
          id: true;
          name: true;
          email: true;
          image: true;
        };
      };
    };
  };
};

type ProjectWithRelations = Project;

const projectInclude = {
  include: {
    owner: {
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
      },
    },
    members: {
      where: {
        status: "ACTIVE",
      },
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
    tasks: {
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        creator: {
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
} as const;

// Validation schemas
const createProjectSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  ownerId: z.string(),
});

const updateProjectSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  status: z.enum(["active", "archived", "completed"]).optional(),
  pulseEnabled: z.boolean().optional(),
  rollupTime: z.string().optional().nullable(),
});

// Types
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

export class ProjectService {
  private static defaultInclude: ProjectInclude = {
    owner: {
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
      },
    },
    members: {
      where: {
        status: "ACTIVE",
      },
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
    tasks: {
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    },
  };

  /**
   * Creates a new project
   */
  static async createProject(input: CreateProjectInput): Promise<ProjectWithRelations> {
    try {
      const validatedInput = createProjectSchema.parse(input);
      
      // Create project with owner as first member
      return (await prisma.project.create({
        data: {
          name: validatedInput.name,
          description: validatedInput.description,
          ownerId: validatedInput.ownerId,
          members: {
            create: {
              userId: validatedInput.ownerId,
              role: "OWNER" as ProjectRole,
              status: "ACTIVE" as ProjectMemberStatus,
              canInviteMembers: true,
              canRemoveMembers: true,
              canUpdateProject: true,
              canDeleteProject: true,
              canManageTasks: true,
              canManageRoles: true,
            },
          },
        },
        include: this.defaultInclude,
      })) as unknown as ProjectWithRelations;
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
  ): Promise<ProjectWithRelations> {
    try {
      const validatedInput = updateProjectSchema.parse(input);
      
      // Check if user has permission to update project
      const project = await this.getProjectWithMembers(projectId);
      if (!project) {
        throw new NotFoundError("Project not found");
      }

      const isOwner = project.ownerId === userId;
      const isAdmin = project.members.some(
        (member: { userId: string; role: ProjectRole }) => member.userId === userId && member.role === "ADMIN"
      );

      if (!isOwner && !isAdmin) {
        throw new ForbiddenError("You don't have permission to update this project");
      }

      // Defensive: ensure pulseEnabled is always set if present in input
      const updateData = { ...validatedInput };
      if (Object.prototype.hasOwnProperty.call(input, 'pulseEnabled')) {
        updateData.pulseEnabled = input.pulseEnabled;
      }
      console.log('Updating project with:', updateData);

      return (await prisma.project.update({
        where: { id: projectId },
        data: updateData,
        include: this.defaultInclude,
      })) as unknown as ProjectWithRelations;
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
  static async getProjectWithMembers(projectId: string): Promise<ProjectWithRelations | null> {
    return (await prisma.project.findUnique({
      where: { id: projectId },
      include: this.defaultInclude,
    })) as unknown as ProjectWithRelations | null;
  }

  /**
   * Gets all projects for a user
   */
  static async getUserProjects(userId: string): Promise<ProjectWithRelations[]> {
    try {
      const projects = await prisma.project.findMany({
        where: {
          OR: [
            { ownerId: userId },
            {
              members: {
                some: {
                  userId: userId,
                  status: "ACTIVE" as ProjectMemberStatus,
                },
              },
            },
          ],
        },
        ...projectInclude,
      });

      return projects as unknown as ProjectWithRelations[];
    } catch (error) {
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