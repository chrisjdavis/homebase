"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GitHubLogoIcon, PlusIcon } from '@radix-ui/react-icons';
import { toast } from 'sonner';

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

interface RepoConnectionProps {
  projectId: string;
  repositories: GitHubRepo[];
}

export function RepoConnection({ projectId, repositories }: RepoConnectionProps) {
  const [isGitHubConnected, setIsGitHubConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const hasRepositories = repositories.length > 0;

  // Check GitHub connection status
  useEffect(() => {
    async function checkGitHubConnection() {
      try {
        const response = await fetch(`/api/projects/${projectId}/github`);
        const data = await response.json();
        setIsGitHubConnected(data.isConnected);
      } catch (error) {
        console.error('Failed to check GitHub connection:', error);
      }
    }

    checkGitHubConnection();
  }, [projectId]);

  const handleAddRepository = async () => {
    try {
      setIsLoading(true);
      
      if (!isGitHubConnected) {
        // If GitHub is not connected, start the OAuth flow
        const response = await fetch(`/api/projects/${projectId}/github/authorize`);
        
        if (!response.ok) {
          throw new Error('Failed to start GitHub authorization');
        }
        
        const data = await response.json();
        if (data.url) {
          window.location.href = data.url;
        } else {
          throw new Error('No authorization URL received');
        }
      } else {
        // If GitHub is connected, navigate to the repository search page
        window.location.href = `/projects/${projectId}/settings?tab=repositories&action=add`;
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to add repository. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Repository Connection</CardTitle>
        <CardDescription>
          Manage connected repositories and their sync settings
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-medium">Connected Repositories</h3>
          <Button 
            size="sm" 
            variant="outline"
            onClick={handleAddRepository}
            disabled={isLoading}
          >
            {isLoading ? (
              'Please wait...'
            ) : (
              <>
                <PlusIcon className="h-4 w-4 mr-2" />
                Add Repository
              </>
            )}
          </Button>
        </div>

        <div className="space-y-4">
          {hasRepositories ? (
            repositories.map(repo => (
              <div key={repo.id} className="rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <GitHubLogoIcon className="h-5 w-5" />
                    <div>
                      <h4 className="text-sm font-medium">{repo.fullName}</h4>
                      <p className="text-xs text-muted-foreground">{repo.defaultBranch} branch</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    Configure
                  </Button>
                </div>
                
                <div className="mt-4 space-y-2">
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded" defaultChecked />
                    <span className="text-sm">Sync issues</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded" defaultChecked />
                    <span className="text-sm">Sync pull requests</span>
                  </label>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <p className="text-sm text-muted-foreground">
                No repositories connected yet. Click "Add Repository" to get started.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
} 