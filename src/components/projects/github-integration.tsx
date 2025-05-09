"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GitHubLogoIcon } from "@radix-ui/react-icons";
import { toast } from "sonner";
import { ProjectWithOwner } from "@/types";

interface GitHubIntegrationProps {
  project: ProjectWithOwner;
}

interface GitHubRepository {
  id: number;
  name: string;
  fullName: string;
  private: boolean;
  defaultBranch: string;
}

interface GitHubStatus {
  isConnected: boolean;
  integration: {
    username: string;
  } | null;
  repositories: GitHubRepository[];
}

export function GitHubIntegration({ project }: GitHubIntegrationProps) {
  console.log('GitHubIntegration rendered', project.id);
  const [isConnected, setIsConnected] = useState(false);
  const [githubUsername, setGithubUsername] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function checkGitHubConnection() {
      try {
        const response = await fetch(`/api/projects/${project.id}/github`);
        const data: GitHubStatus = await response.json();
        setIsConnected(data.isConnected);
        setGithubUsername(data.integration?.username || null);
        console.log('GitHubIntegration state:', {
          projectId: project.id,
          isConnected: data.isConnected,
          githubUsername: data.integration?.username || null,
        });
      } catch (error) {
        console.error("Failed to check GitHub connection:", error);
      } finally {
        setIsLoading(false);
      }
    }

    checkGitHubConnection();
  }, [project.id]);

  const handleConnect = async () => {
    try {
      // Get the OAuth URL from our backend
      const response = await fetch(`/api/projects/${project.id}/github/authorize`);
      const { url } = await response.json();
      
      // Store the project ID in session storage for after OAuth
      sessionStorage.setItem('connecting_project_id', project.id);
      
      // Redirect to GitHub OAuth
      window.location.href = url;
    } catch (error) {
      console.error("Failed to connect GitHub:", error);
      toast.error("Failed to connect GitHub");
    }
  };

  const handleDisconnect = async () => {
    try {
      const response = await fetch(`/api/projects/${project.id}/github`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to disconnect GitHub");
      }

      setIsConnected(false);
      setGithubUsername(null);
      toast.success("GitHub disconnected successfully");
    } catch (error) {
      console.error("Failed to disconnect GitHub:", error);
      toast.error("Failed to disconnect GitHub");
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>GitHub Integration</CardTitle>
          <CardDescription>Loading...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>GitHub Integration</CardTitle>
        <CardDescription>
          Connect your project with GitHub to sync issues, pull requests, and more
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h4 className="text-sm font-medium">GitHub Connection</h4>
            <p className="text-sm text-muted-foreground">
              {isConnected
                ? `Connected to GitHub as ${githubUsername}`
                : "Connect your project to GitHub to enable synchronization"}
            </p>
          </div>
          {isConnected ? (
            <Button
              variant="destructive"
              onClick={handleDisconnect}
              className="w-[120px]"
            >
              Disconnect
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={handleConnect}
              className="w-[120px]"
            >
              <GitHubLogoIcon className="h-4 w-4 mr-2" />
              Connect
            </Button>
          )}
        </div>

        {isConnected && (
          <div className="space-y-4">
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Connected Repositories</h4>
              {/* Repository list will go here */}
            </div>
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Sync Settings</h4>
              {/* Sync settings will go here */}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
} 