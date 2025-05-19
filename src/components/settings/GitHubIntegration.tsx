"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GitHubLogoIcon } from '@radix-ui/react-icons';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface GitHubIntegrationProps {
  projectId: string;
}

interface Integration {
  installationId: number;
  accountLogin?: string;
  accountType?: string;
  // Add other fields as needed
}

export function GitHubIntegration({ 
  projectId
}: GitHubIntegrationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [selectedIntegration, setSelectedIntegration] = useState<string | null>(null);

  useEffect(() => {
    // Always check integration status on mount and when projectId changes
    checkIntegrationStatus();
    // Also check if we just completed integration
    if (searchParams.get('integration') === 'success') {
      // Clear the success parameter
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('integration');
      window.history.replaceState({}, '', newUrl.toString());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const checkIntegrationStatus = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}/github`);
      if (!response.ok) throw new Error('Failed to check integration status');
      const data = await response.json();
      setIsConnected(data.isConnected);
      if (data.isConnected && searchParams.get('integration') === 'success') {
        toast.success('GitHub integration connected successfully');
      }
    } catch (error) {
      setIsConnected(false);
    }
  };

  const handleConnect = async () => {
    setIsLoading(true);
    try {
      // Check for existing integrations
      const res = await fetch('/api/github/integrations');
      const data = await res.json();
      if (data.integrations && data.integrations.length > 0) {
        setIntegrations(data.integrations);
        setSelectedIntegration(data.integrations[0].installationId.toString());
        setShowModal(true);
        setIsLoading(false);
        return;
      }
      // No integrations, proceed with normal flow
      await startNormalConnect();
    } catch (error) {
      toast.error('Failed to check for existing GitHub connections.');
    } finally {
      setIsLoading(false);
    }
  };

  const startNormalConnect = async () => {
    try {
      setIsLoading(true);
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
    } catch (error) {
      toast.error('Failed to connect to GitHub. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReuse = async () => {
    if (!selectedIntegration) return;
    setIsLoading(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/github/reuse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ installationId: Number(selectedIntegration) }),
      });
      if (!response.ok) {
        throw new Error('Failed to reuse GitHub connection');
      }
      setShowModal(false);
      toast.success('GitHub connection reused successfully');
      checkIntegrationStatus();
    } catch (error) {
      toast.error('Failed to reuse GitHub connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/projects/${projectId}/github`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to disconnect from GitHub');
      }

      setIsConnected(false);
      toast.success('Successfully disconnected from GitHub');
      router.refresh();
    } catch (error) {
      toast.error('Failed to disconnect from GitHub. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>GitHub Integration</CardTitle>
        <CardDescription>
          Connect your project with GitHub to sync repositories and track issues
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <GitHubLogoIcon className="h-6 w-6" />
            <div>
              <h3 className="text-sm font-medium">GitHub Connection</h3>
              <p className="text-sm text-muted-foreground">
                {isConnected ? 'Connected to GitHub' : 'Not connected to GitHub'}
              </p>
            </div>
          </div>
          <Button 
            variant={isConnected ? "destructive" : "default"}
            onClick={isConnected ? handleDisconnect : handleConnect}
            disabled={isLoading}
          >
            {isLoading ? 'Please wait...' : (isConnected ? 'Disconnect' : 'Connect GitHub')}
          </Button>
        </div>

        {/* Modal for reusing existing integration */}
        {showModal && (
          <Dialog open={showModal} onOpenChange={setShowModal}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Reuse Existing GitHub Connection</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <p>Select an existing GitHub connection to reuse for this project, or connect a different account.</p>
                {integrations.length > 1 ? (
                  <Select value={selectedIntegration!} onValueChange={setSelectedIntegration}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a GitHub connection" />
                    </SelectTrigger>
                    <SelectContent>
                      {/* Deduplicate by installationId just in case */}
                      {Array.from(new Map(integrations.map(i => [i.installationId, i])).values()).map((integration) => (
                        <SelectItem key={integration.installationId} value={integration.installationId.toString()}>
                          {integration.accountLogin
                            ? `${integration.accountType === 'Organization' ? 'Org' : 'User'}: @${integration.accountLogin}`
                            : `Installation #${integration.installationId}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <div>
                    {integrations[0].accountLogin
                      ? `${integrations[0].accountType === 'Organization' ? 'Org' : 'User'}: @${integrations[0].accountLogin}`
                      : `Installation #${integrations[0].installationId}`}
                  </div>
                )}
                <div className="flex gap-2 justify-end">
                  <Button onClick={handleReuse} disabled={isLoading}>
                    {isLoading ? 'Reusing...' : 'Reuse selected connection'}
                  </Button>
                  <Button variant="outline" onClick={startNormalConnect} disabled={isLoading}>
                    Connect a different account
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {isConnected && (
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium mb-2">Integration Settings</h4>
              <div className="space-y-2">
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded" />
                  <span className="text-sm">Sync issues automatically</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded" />
                  <span className="text-sm">Enable webhook notifications</span>
                </label>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
} 