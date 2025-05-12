import { prisma } from "@/lib/prisma";
import { Prisma } from '@prisma/client';
import type { ProjectRole, ProjectMemberStatus, ProjectMember, Project } from '@/types';
import { z } from "zod";
import { APIError, ValidationError, NotFoundError, ForbiddenError, InternalError } from "@/lib/errors";

// Types
type ProjectMemberWithRelations = ProjectMember & { user: ProjectMember['user']; project: Project };
type ProjectMemberPrismaResult = {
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
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
  };
  project: {
    id: string;
    name: string;
    description: string | null;
    status: string;
    ownerId: string;
    createdAt: Date;
    updatedAt: Date;
    avatarUrl: string | null;
  };
};

// Validation schemas
const addMemberSchema = z.object({
  userId: z.string(),
  projectId: z.string(),
  role: z.enum(['OWNER', 'ADMIN', 'MEMBER', 'VIEWER']).default('MEMBER'),
  status: z.enum(['ACTIVE', 'INACTIVE', 'PENDING', 'BLOCKED']).default('ACTIVE'),
  permissions: z.object({
    canInviteMembers: z.boolean().default(false),
    canRemoveMembers: z.boolean().default(false),
    canUpdateProject: z.boolean().default(false),
    canDeleteProject: z.boolean().default(false),
    canManageTasks: z.boolean().default(false),
    canManageRoles: z.boolean().default(false),
  }).default({}),
});

const updateMemberSchema = z.object({
  role: z.enum(['OWNER', 'ADMIN', 'MEMBER', 'VIEWER']).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'PENDING', 'BLOCKED']).optional(),
  permissions: z.object({
    canInviteMembers: z.boolean().optional(),
    canRemoveMembers: z.boolean().optional(),
    canUpdateProject: z.boolean().optional(),
    canDeleteProject: z.boolean().optional(),
    canManageTasks: z.boolean().optional(),
    canManageRoles: z.boolean().optional(),
  }).optional(),
});

export type AddMemberInput = z.infer<typeof addMemberSchema>;
export type UpdateMemberInput = z.infer<typeof updateMemberSchema>;

export class ProjectMemberService {
  /**
   * Adds a new member to a project
   */
  static async addMember(
    input: AddMemberInput,
    actorId: string
  ): Promise<ProjectMemberWithRelations> {
    try {
      const validatedInput = addMemberSchema.parse(input);

      // Check if project exists and actor has permission
      const project = await prisma.project.findUnique({
        where: { id: validatedInput.projectId },
        include: {
          members: {
            where: { userId: actorId },
          },
        },
      });

      if (!project) {
        throw new NotFoundError("Project not found");
      }

      const actorMember = project.members[0];
      
      if (!actorMember || 
          (!actorMember.canInviteMembers && 
           project.ownerId !== actorId && 
           actorMember.role !== 'ADMIN')) {
        throw new ForbiddenError("You don't have permission to add members");
      }

      // Check if user is already a member
      const existingMember = await prisma.projectMember.findUnique({
        where: {
          projectId_userId: {
            projectId: validatedInput.projectId,
            userId: validatedInput.userId,
          },
        },
      });

      if (existingMember) {
        throw new ValidationError("User is already a member of this project");
      }

      // Add member with validated input
      const createdMember = await prisma.projectMember.create({
        data: {
          projectId: validatedInput.projectId,
          userId: validatedInput.userId,
          role: validatedInput.role,
          status: validatedInput.status,
          createdBy: actorId,
          ...validatedInput.permissions,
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
          project: true,
        },
      });
      // Patch the project property to match the Project type
      const patchedProject = {
        ...createdMember.project,
        owner: { id: '', name: null, email: '', image: null },
        members: [],
        tasks: [],
      };
      return { ...createdMember, project: patchedProject };
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new ValidationError("Invalid member data", error);
      }
      if (error instanceof APIError) throw error;
      throw new InternalError("Failed to add member", error);
    }
  }

  /**
   * Updates a member's role and permissions
   */
  static async updateMember(
    memberId: string,
    input: UpdateMemberInput,
    actorId: string
  ): Promise<ProjectMemberWithRelations> {
    try {
      const validatedInput = updateMemberSchema.parse(input);

      // Get member to update
      const memberToUpdate = await prisma.projectMember.findUnique({
        where: { id: memberId },
        include: {
          project: {
            include: {
              members: {
                where: { userId: actorId },
              },
            },
          },
        },
      });

      if (!memberToUpdate) {
        throw new NotFoundError("Member not found");
      }

      const actorMember = memberToUpdate.project.members[0];

      // Check permissions
      if (!actorMember || 
          (!actorMember.canManageRoles && 
           memberToUpdate.project.ownerId !== actorId && 
           actorMember.role !== 'ADMIN')) {
        throw new ForbiddenError("You don't have permission to update member roles");
      }

      // Don't allow updating the owner's role
      if (memberToUpdate.project.ownerId === memberToUpdate.userId) {
        throw new ForbiddenError("Cannot update the project owner's role");
      }

      // Update member
      const updatedMember = await prisma.projectMember.update({
        where: { id: memberId },
        data: {
          ...validatedInput,
          updatedBy: actorId,
          updatedAt: new Date(),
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
          project: true,
        },
      });
      // Patch the project property to match the Project type
      const patchedProject = {
        ...updatedMember.project,
        owner: { id: '', name: null, email: '', image: null },
        members: [],
        tasks: [],
      };
      return { ...updatedMember, project: patchedProject };
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new ValidationError("Invalid member data", error);
      }
      if (error instanceof APIError) throw error;
      throw new InternalError("Failed to update member", error);
    }
  }

  /**
   * Removes a member from a project
   */
  static async removeMember(
    memberId: string,
    actorId: string
  ): Promise<void> {
    try {
      // Get member to remove
      const memberToRemove = await prisma.projectMember.findUnique({
        where: { id: memberId },
        include: {
          project: {
            include: {
              members: {
                where: { userId: actorId },
              },
            },
          },
        },
      });

      if (!memberToRemove) {
        throw new NotFoundError("Member not found");
      }

      const actorMember = memberToRemove.project.members[0];

      // Check permissions
      if (!actorMember || 
          (!actorMember.canRemoveMembers && 
           memberToRemove.project.ownerId !== actorId && 
           actorMember.role !== 'ADMIN')) {
        throw new ForbiddenError("You don't have permission to remove members");
      }

      // Don't allow removing the owner
      if (memberToRemove.project.ownerId === memberToRemove.userId) {
        throw new ForbiddenError("Cannot remove the project owner");
      }

      // Remove member
      await prisma.projectMember.delete({
        where: { id: memberId },
      });
    } catch (error) {
      if (error instanceof APIError) throw error;
      throw new InternalError("Failed to remove member", error);
    }
  }

  /**
   * Gets all members of a project
   */
  static async getProjectMembers(
    projectId: string,
    actorId: string
  ): Promise<ProjectMemberWithRelations[]> {
    try {
      // Check if user has access to project
      const project = await prisma.project.findFirst({
        where: {
          id: projectId,
          OR: [
            { ownerId: actorId },
            { members: { some: { userId: actorId } } },
          ],
        },
      });

      if (!project) {
        throw new NotFoundError("Project not found or access denied");
      }

      const members = await prisma.projectMember.findMany({
        where: { projectId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          project: true,
        },
        orderBy: [
          { role: 'asc' },
          { joinedAt: 'desc' },
        ],
      });
      // Patch the project property to match the Project type
      const patchedMembers = members.map((member: ProjectMemberPrismaResult) => ({
        ...member,
        project: {
          ...member.project,
          owner: { id: '', name: null, email: '', image: null },
          members: [],
          tasks: [],
        },
      })) as ProjectMemberWithRelations[];
      return patchedMembers;
    } catch (error) {
      if (error instanceof APIError) throw error;
      throw new InternalError("Failed to fetch project members", error);
    }
  }

  /**
   * Gets a specific member of a project
   */
  static async getProjectMember(
    memberId: string,
    actorId: string
  ): Promise<ProjectMemberWithRelations> {
    try {
      const member = await prisma.projectMember.findUnique({
        where: { id: memberId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          project: true,
        },
      });

      if (!member) {
        throw new NotFoundError("Member not found");
      }

      // Check if actor has access to project
      const hasAccess = member.project.ownerId === actorId ||
                       member.userId === actorId ||
                       await prisma.projectMember.findFirst({
                         where: {
                           projectId: member.projectId,
                           userId: actorId,
                         },
                       });

      if (!hasAccess) {
        throw new ForbiddenError("You don't have access to this member");
      }

      // Patch the project property to match the Project type
      const patchedProject = {
        ...member.project,
        owner: { id: '', name: null, email: '', image: null },
        members: [],
        tasks: [],
      };
      return { ...member, project: patchedProject };
    } catch (error) {
      if (error instanceof APIError) throw error;
      throw new InternalError("Failed to fetch project member", error);
    }
  }
} 