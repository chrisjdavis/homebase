"use client";

import { Suspense, useState } from "react";
import dynamic from "next/dynamic";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const GitHubRepoSearch = dynamic(
  () => import("./GitHubRepoSearch").then(mod => mod.GitHubRepoSearch),
  { ssr: false }
);

const GitHubRepoDisconnect = dynamic(
  () => import("./GitHubRepoDisconnect").then(mod => mod.GitHubRepoDisconnect),
  { ssr: false }
);

interface GitHubRepo {
  id: string;
  name: string;
  integration: {
    username: string | null;
  };
}

interface GitHubIntegrationSectionProps {
  projectId: string;
  githubRepos: GitHubRepo[];
}

export function GitHubIntegrationSection({ projectId, githubRepos }: GitHubIntegrationSectionProps) {
  const hasGitHubRepo = githubRepos.length > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>GitHub Integration</CardTitle>
        <CardDescription>
          {hasGitHubRepo
            ? "Manage your connected GitHub repository"
            : "Connect a GitHub repository to this project"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {hasGitHubRepo ? (
          <div className="space-y-4">
            {githubRepos.map((repo) => (
              <div key={repo.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h3 className="font-medium">{repo.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    Connected via {repo.integration.username || 'Unknown User'}
                  </p>
                </div>
                <GitHubRepoDisconnect
                  projectId={projectId}
                  repoId={repo.id}
                  repoName={repo.name}
                />
              </div>
            ))}
          </div>
        ) : (
          <Suspense fallback={<Skeleton className="h-[400px]" />}>
            <GitHubRepoSearch
              projectId={projectId}
              onSelect={(repo) => {
                // Refresh the page to show the newly connected repository
                window.location.reload();
              }}
            />
          </Suspense>
        )}
      </CardContent>
    </Card>
  );
} 