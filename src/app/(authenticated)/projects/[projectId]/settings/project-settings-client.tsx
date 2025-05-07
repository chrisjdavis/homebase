"use client";

import { ProjectSettings } from '@/components/settings/ProjectSettings';
import { GitHubIntegration } from '@/components/settings/GitHubIntegration';
import { RepoConnection } from '@/components/settings/RepoConnection';
import { GitHubRepoSearch } from '@/components/projects/GitHubRepoSearch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProjectHeader } from "@/components/projects/project-header";
import { ProjectNavigation } from "@/components/projects/project-navigation";
import { type Project } from '@/types';

interface GitHubRepo {
  id: string;
  name: string;
  fullName: string;
  defaultBranch: string;
  integration: {
    id: string;
    installationId: number;
  };
}

interface ExtendedProject extends Project {
  githubRepos: GitHubRepo[];
}

interface ProjectSettingsClientProps {
  project: ExtendedProject;
  githubIntegration: {
    id: string;
    installationId: number;
  } | null;
  tab: string;
  action?: string;
}

const GitHubRepoSearchWrapper = ({ projectId }: { projectId: string }) => {
  return (
    <GitHubRepoSearch
      projectId={projectId}
      onSelect={() => {
        window.location.href = `/projects/${projectId}/settings?tab=repositories`;
      }}
    />
  );
};

export function ProjectSettingsClient({ 
  project, 
  githubIntegration, 
  tab, 
  action 
}: ProjectSettingsClientProps) {
  const showRepoSearch = action === 'add' && tab === 'repositories';

  return (
    <div className="space-y-6">
      <ProjectHeader project={project} />
      <ProjectNavigation projectId={project.id} />
      
      <div className="flex-1 space-y-4 p-8 pt-6">
        <Tabs defaultValue={tab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="github">GitHub Integration</TabsTrigger>
            <TabsTrigger value="repositories">Repositories</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-4">
            <ProjectSettings 
              projectId={project.id}
              project={project}
            />
          </TabsContent>

          <TabsContent value="github" className="space-y-4">
            <GitHubIntegration 
              projectId={project.id}
              isConnected={!!githubIntegration?.installationId}
            />
          </TabsContent>

          <TabsContent value="repositories" className="space-y-4">
            {showRepoSearch ? (
              <GitHubRepoSearchWrapper projectId={project.id} />
            ) : (
              <RepoConnection 
                projectId={project.id}
                repositories={project.githubRepos}
              />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
} 