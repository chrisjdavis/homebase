import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProjectSettingsClient } from './project-settings-client';
import { Metadata } from 'next';

interface PageParams {
  projectId: string;
}

interface PageSearchParams {
  tab?: string;
  action?: string;
}

interface Props {
  params?: Promise<PageParams>;
  searchParams?: Promise<PageSearchParams>;
}

async function getProject(projectId: string, userId: string) {
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      OR: [
        { ownerId: userId },
        { members: { some: { userId } } }
      ]
    },
    include: {
      owner: true,
      members: {
        include: {
          user: true
        }
      },
      githubRepos: {
        include: {
          integration: {
            select: {
              id: true,
              installationId: true
            }
          }
        }
      },
      tasks: {
        include: {
          assignee: true
        }
      }
    }
  });

  if (!project) {
    notFound();
  }

  // Transform GitHub repos to match the expected format
  const transformedProject = {
    ...project,
    githubRepos: project.githubRepos.map((repo: import("@/types").GitHubRepo) => ({
      id: repo.id,
      name: repo.name,
      fullName: repo.fullName,
      defaultBranch: repo.defaultBranch,
      integration: {
        id: repo.integration.id,
        installationId: repo.integration.installationId
      }
    }))
  };

  return transformedProject;
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const resolvedParams = await (params ?? Promise.resolve({ projectId: '' }));
  return {
    title: `Project Settings - ${resolvedParams.projectId}`,
  };
}

export default async function Page({ params, searchParams }: Props) {
  const resolvedParams = await (params ?? Promise.resolve({ projectId: '' }));
  const resolvedSearchParams = await (searchParams ?? Promise.resolve({ tab: 'general', action: undefined }));
  
  const projectId = resolvedParams.projectId;
  if (!projectId) {
    notFound();
  }

  const tab = resolvedSearchParams.tab || 'general';
  const action = resolvedSearchParams.action;

  const session = await getServerSession(authOptions);
  if (!session?.user) {
    notFound();
  }

  const project = await getProject(projectId, session.user.id);
  
  const githubIntegration = await prisma.gitHubIntegration.findFirst({
    where: { userId: session.user.id },
    select: {
      id: true,
      installationId: true
    }
  });

  return (
    <ProjectSettingsClient 
      project={project}
      _githubIntegration={githubIntegration}
      tab={tab}
      action={action}
    />
  );
} 