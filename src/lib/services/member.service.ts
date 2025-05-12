import { prisma } from "@/lib/prisma";
import type { ProjectRole } from '@/types';
import type { ProjectMember } from '@/types';
import { z } from "zod";
import { TRPCError } from "@trpc/server";

// Validation schemas
const inviteMemberSchema = z.object({
  email: z.string().email(),
  role: z.enum(['OWNER', 'ADMIN', 'MEMBER', 'VIEWER']),
  projectId: z.string(),
  inviterId: z.string(),
});

const updateMemberRoleSchema = z.object({
  role: z.enum(['OWNER', 'ADMIN', 'MEMBER', 'VIEWER']),
});

// Types
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleSchema>;

export class MemberService {
  /**
   * Invites a new member to a project
   */
  static async inviteMember(input: InviteMemberInput): Promise<void> {
    try {
      const validatedInput = inviteMemberSchema.parse(input);

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: validatedInput.email },
      });

      // Check if user is already a member
      if (existingUser) {
        const existingMember = await prisma.projectMember.findUnique({
          where: {
            projectId_userId: {
              projectId: validatedInput.projectId,
              userId: existingUser.id,
            },
          },
        });

        if (existingMember) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "User is already a member of this project",
          });
        }
      }

      // Check if invitation already exists
      const existingInvitation = await prisma.teamInvitation.findUnique({
        where: {
          email_projectId: {
            email: validatedInput.email,
            projectId: validatedInput.projectId,
          },
        },
      });

      if (existingInvitation) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invitation already sent to this email",
        });
      }

      // Create invitation
      await prisma.teamInvitation.create({
        data: {
          ...validatedInput,
          token: Math.random().toString(36).substring(2),
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid invitation data",
          cause: error,
        });
      }
      if (error instanceof TRPCError) throw error;
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to invite member",
        cause: error,
      });
    }
  }

  /**
   * Accepts a project invitation
   */
  static async acceptInvitation(
    token: string,
    userId: string
  ): Promise<ProjectMember> {
    try {
      const invitation = await prisma.teamInvitation.findUnique({
        where: { token },
        include: { project: true },
      });

      if (!invitation) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Invitation not found",
        });
      }

      if (invitation.status !== "PENDING") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invitation is no longer valid",
        });
      }

      if (invitation.expiresAt < new Date()) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invitation has expired",
        });
      }

      // Create project member
      const member = await prisma.projectMember.create({
        data: {
          projectId: invitation.projectId,
          userId,
          role: invitation.role,
        },
      });
      const user = await prisma.user.findUnique({ where: { id: userId } });

      // Update invitation status
      await prisma.teamInvitation.update({
        where: { id: invitation.id },
        data: { status: "ACCEPTED" },
      });

      return { ...member, user } as ProjectMember;
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to accept invitation",
        cause: error,
      });
    }
  }

  /**
   * Updates a member's role
   */
  static async updateMemberRole(
    projectId: string,
    memberId: string,
    input: UpdateMemberRoleInput,
    userId: string
  ): Promise<ProjectMember> {
    try {
      const validatedInput = updateMemberRoleSchema.parse(input);

      // Check if user has permission to update roles
      const project = await prisma.project.findUnique({
        where: { id: projectId },
        include: { members: true },
      });

      if (!project) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Project not found",
        });
      }

      const isOwner = project.ownerId === userId;
      const isAdmin = project.members.some(
        (member: { userId: string; role: ProjectRole; id: string }) => member.userId === userId && member.role === 'ADMIN'
      );

      if (!isOwner && !isAdmin) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You don't have permission to update member roles",
        });
      }

      const updatedMember = await prisma.projectMember.update({
        where: {
          id: memberId,
        },
        data: {
          role: validatedInput.role,
        },
      });
      const user = await prisma.user.findUnique({ where: { id: updatedMember.userId } });
      return { ...updatedMember, user } as ProjectMember;
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid role data",
          cause: error,
        });
      }
      if (error instanceof TRPCError) throw error;
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to update member role",
        cause: error,
      });
    }
  }

  /**
   * Removes a member from a project
   */
  static async removeMember(
    projectId: string,
    memberId: string,
    userId: string
  ): Promise<void> {
    try {
      // Check if user has permission to remove members
      const project = await prisma.project.findUnique({
        where: { id: projectId },
        include: { members: true },
      });

      if (!project) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Project not found",
        });
      }

      const isOwner = project.ownerId === userId;
      const isAdmin = project.members.some(
        (member: { userId: string; role: ProjectRole; id: string }) => member.userId === userId && member.role === 'ADMIN'
      );

      if (!isOwner && !isAdmin) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You don't have permission to remove members",
        });
      }

      // Don't allow removing the owner
      const memberToRemove = project.members.find(
        (member: { userId: string; role: ProjectRole; id: string }) => member.id === memberId
      );
      if (memberToRemove?.userId === project.ownerId) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Cannot remove the project owner",
        });
      }

      await prisma.projectMember.delete({
        where: { id: memberId },
      });
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to remove member",
        cause: error,
      });
    }
  }
} 