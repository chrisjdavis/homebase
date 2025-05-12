import { notFound } from "next/navigation";
import { TeamManagement } from "@/components/projects/team-management";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ProjectRole } from '@prisma/client';
import { ProjectHeader } from "@/components/projects/project-header";
import { ProjectNavigation } from "@/components/projects/project-navigation";

interface TeamPageProps {
  params: Promise<{
    projectId: string;
  }>;
}

export default async function TeamPage({ params }: TeamPageProps) {
  const { projectId } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user) return notFound();

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      owner: true,
      members: {
        include: {
          user: true,
        },
      },
      tasks: {
        include: {
          assignee: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true
            }
          }
        }
      },
      invitations: {
        where: {
          status: "PENDING",
        },
        select: {
          id: true,
          email: true,
          status: true,
          createdAt: true,
        },
      },
      githubRepos: {
        select: {
          id: true,
          name: true,
          fullName: true,
          defaultBranch: true,
          integration: {
            select: {
              id: true,
              installationId: true
            }
          }
        }
      }
    },
  });

  if (!project) return notFound();

  // Check if user is a member of the project
  const isMember = project.members.some((member: import("@/types").ProjectMember) => member.user.id === session.user.id);
  if (!isMember) return notFound();

  const teamMembers = project.members.map((member: import("@/types").ProjectMember) => ({
    id: member.user.id,
    name: member.user.name,
    email: member.user.email,
    image: member.user.image,
    role: project.ownerId === member.user.id ? ("OWNER" as const) : member.role as "MEMBER" | "ADMIN",
    isOwner: project.ownerId === member.user.id
  }));

  return (
    <div className="space-y-6">
      <ProjectHeader project={project} />
      <ProjectNavigation projectId={project.id} />
      
      <div className="container mx-auto py-6">
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold">Team Management</h1>
            <p className="text-muted-foreground">
              Manage your project team members and their roles
            </p>
          </div>
          <TeamManagement
            projectId={projectId}
            teamMembers={teamMembers}
            invitations={project.invitations}
          />
        </div>
      </div>
    </div>
  );
} 