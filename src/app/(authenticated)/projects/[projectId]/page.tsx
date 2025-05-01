import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { TeamManagement } from "@/components/projects/team-management";
import { User } from "@/prisma/client";

interface ProjectMember {
  user: Pick<User, 'id' | 'name' | 'email' | 'image'>;
}

interface ProjectPageProps {
  params: {
    projectId: string;
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/auth/signin");
  }

  // Fetch project with members and invitations
  const project = await prisma.project.findUnique({
    where: { id: params.projectId },
    include: {
      owner: true,
      members: {
        include: {
          user: true
        }
      },
      tasks: {
        include: {
          assignee: true,
          creator: true
        }
      },
      invitations: {
        select: {
          id: true,
          email: true,
          status: true,
          createdAt: true,
        },
      },
    }
  });

  if (!project) {
    redirect("/projects");
  }

  // Check if user is authorized to view this project
  const isTeamMember = project.members.some(
    (member: ProjectMember) => member.user.id === session.user.id
  );
  const isOwner = project.ownerId === session.user.id;

  if (!isTeamMember && !isOwner) {
    redirect("/projects");
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{project.name}</h1>
        {project.description && (
          <p className="mt-2 text-gray-600">{project.description}</p>
        )}
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <TeamManagement
            projectId={project.id}
            teamMembers={project.members.map((member: ProjectMember) => member.user)}
            invitations={project.invitations}
          />
        </div>
      </div>
    </div>
  );
} 