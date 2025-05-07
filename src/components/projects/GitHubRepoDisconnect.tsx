"use client";

import { Button } from "@/components/ui/button";
import { Unlink } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

interface GitHubRepoDisconnectProps {
  projectId: string;
  repoId: string;
  repoName: string;
}

export function GitHubRepoDisconnect({
  projectId,
  repoId,
  repoName,
}: GitHubRepoDisconnectProps) {
  const handleDisconnect = async () => {
    try {
      const response = await fetch(
        `/api/projects/${projectId}/github/repositories/${repoId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to disconnect repository");
      }

      toast.success("Repository disconnected successfully");
      // Refresh the page to show the updated state
      window.location.reload();
    } catch (error) {
      console.error("Error disconnecting repository:", error);
      toast.error("Failed to disconnect repository");
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Unlink className="h-4 w-4 mr-2" />
          Disconnect
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Disconnect Repository</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to disconnect {repoName}? This will remove the connection between your project and the repository, but won't affect the repository itself.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleDisconnect}>
            Disconnect
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
} 