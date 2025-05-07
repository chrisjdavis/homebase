"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GitHubLogoIcon } from '@radix-ui/react-icons';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';

interface GitHubIntegrationProps {
  projectId: string;
  isConnected?: boolean;
}

export function GitHubIntegration({ 
  projectId, 
  isConnected: initialIsConnected = false
}: GitHubIntegrationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(initialIsConnected);

  useEffect(() => {
    // Check if we just completed integration
    if (searchParams.get('integration') === 'success') {
      checkIntegrationStatus();
      // Clear the success parameter
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('integration');
      window.history.replaceState({}, '', newUrl.toString());
    }
  }, [searchParams]);

  const checkIntegrationStatus = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}/github`);
      if (!response.ok) throw new Error('Failed to check integration status');
      const data = await response.json();
      setIsConnected(data.isConnected);
      if (data.isConnected) {
        toast.success('GitHub integration connected successfully');
      }
    } catch (error) {
      console.error('Error checking GitHub integration:', error);
    }
  };

  const handleConnect = async () => {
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
      console.error('Error connecting to GitHub:', error);
      toast.error('Failed to connect to GitHub. Please try again.');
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
      console.error('Error disconnecting from GitHub:', error);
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