"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GitHubLogoIcon, PlusIcon } from '@radix-ui/react-icons';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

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

interface WebhookInfo {
  id: number;
  url: string;
  config: { url: string };
  active: boolean;
}

interface RepoConnectionProps {
  projectId: string;
  repositories: GitHubRepo[];
}

export function RepoConnection({ projectId, repositories }: RepoConnectionProps) {
  const [isGitHubConnected, setIsGitHubConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const hasRepositories = repositories.length > 0;
  const [webhookModalRepo, setWebhookModalRepo] = useState<GitHubRepo | null>(null);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [webhookInfo, setWebhookInfo] = useState<Record<string, WebhookInfo | null>>({});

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

  useEffect(() => {
    repositories.forEach(async (repo) => {
      try {
        const res = await fetch(`/api/projects/${projectId}/github/repositories/${repo.id}`);
        const data = await res.json();
        if (data.success && Array.isArray(data.webhooks)) {
          // Find the webhook for this app (by URL or other logic)
          // For now, just take the first webhook with a config.url
          const found = data.webhooks.find((w: WebhookInfo) => w.config?.url);
          setWebhookInfo((prev) => ({ ...prev, [repo.id]: found || null }));
        } else {
          setWebhookInfo((prev) => ({ ...prev, [repo.id]: null }));
        }
      } catch {
        setWebhookInfo((prev) => ({ ...prev, [repo.id]: null }));
      }
    });
  }, [projectId, repositories]);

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

  const handleOpenWebhookModal = (repo: GitHubRepo) => {
    setWebhookModalRepo(repo);
  };

  const handleCloseWebhookModal = () => {
    setWebhookModalRepo(null);
  };

  // Fetch webhook info for a single repo
  const fetchWebhookInfoForRepo = async (repo: GitHubRepo) => {
    try {
      const res = await fetch(`/api/projects/${projectId}/github/repositories/${repo.id}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.webhooks)) {
        const found = data.webhooks.find((w: WebhookInfo) => w.config?.url);
        setWebhookInfo((prev) => ({ ...prev, [repo.id]: found || null }));
      } else {
        setWebhookInfo((prev) => ({ ...prev, [repo.id]: null }));
      }
    } catch {
      setWebhookInfo((prev) => ({ ...prev, [repo.id]: null }));
    }
  };

  const handleCreateWebhook = async () => {
    setIsSubmitting(true);
    try {
      if (!webhookModalRepo) return;
      const response = await fetch(`/api/projects/${projectId}/github/repositories/${webhookModalRepo.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}), // No webhookUrl needed
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create webhook');
      }
      toast.success('Webhook created successfully!');
      // Refresh webhook info for this repo
      await fetchWebhookInfoForRepo(webhookModalRepo);
      handleCloseWebhookModal();
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message || 'Failed to create webhook');
      } else {
        toast.error('Failed to create webhook');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveWebhook = async (repoId: string, webhookId: number) => {
    try {
      const res = await fetch(`/api/projects/${projectId}/github/repositories/${repoId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhookId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to remove webhook');
      toast.success('Webhook removed successfully!');
      setWebhookInfo((prev) => ({ ...prev, [repoId]: null }));
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message || 'Failed to remove webhook');
      } else {
        toast.error('Failed to remove webhook');
      }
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
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm">
                      Configure
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => handleOpenWebhookModal(repo)}>
                      Create Webhook
                    </Button>
                  </div>
                </div>
                {/* Webhook info */}
                <div className="mt-4">
                  {webhookInfo[repo.id] ? (
                    <Card className="bg-muted/50 border border-muted-foreground/10 p-3 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                      <div className="flex flex-col md:flex-row md:items-center gap-2">
                        <span className="text-xs text-muted-foreground">Webhook:</span>
                        <span className="text-xs font-mono bg-white/5 px-2 py-1 rounded break-all">{webhookInfo[repo.id]?.config.url}</span>
                        <Badge variant={webhookInfo[repo.id]?.active ? 'success' : 'destructive'} className="ml-2">
                          {webhookInfo[repo.id]?.active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <Button variant="destructive" size="sm" onClick={() => handleRemoveWebhook(repo.id, webhookInfo[repo.id]!.id)}>
                        Remove Webhook
                      </Button>
                    </Card>
                  ) : (
                    <div className="text-xs text-muted-foreground">No webhook set up for this repo.</div>
                  )}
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
        {/* Webhook Modal */}
        <Dialog open={!!webhookModalRepo} onOpenChange={handleCloseWebhookModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Webhook for {webhookModalRepo?.fullName}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p>The webhook URL will be set automatically based on your environment.</p>
            </div>
            <DialogFooter>
              <Button onClick={handleCreateWebhook} disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Create Webhook"}
              </Button>
              <Button variant="ghost" onClick={handleCloseWebhookModal} disabled={isSubmitting}>
                Cancel
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
} 