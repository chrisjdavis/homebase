"use client";

import { useState, useEffect, useCallback } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Loader2, Star, Lock, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

interface Repository {
  id: number;
  name: string;
  fullName: string;
  private: boolean;
  defaultBranch: string;
  description: string | null;
  stars: number;
  language: string | null;
}

interface GitHubRepoSearchProps {
  projectId: string;
  onSelect: (repo: Repository) => void;
  className?: string;
}

export function GitHubRepoSearch({
  projectId,
  onSelect,
  className,
}: GitHubRepoSearchProps) {
  const [query, setQuery] = useState("");
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debouncedQuery = useDebounce(query, 300);

  // Search repositories when query changes
  const searchRepositories = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setRepositories([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/projects/${projectId}/github/repositories?query=${encodeURIComponent(
          searchQuery
        )}`
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to search repositories");
      }

      const data = await response.json();
      setRepositories(data.repositories);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to search repositories");
      setRepositories([]);
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  // Handle repository selection
  const handleSelect = async (repo: Repository) => {
    try {
      const response = await fetch(
        `/api/projects/${projectId}/github/repositories`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: repo.name,
            fullName: repo.fullName,
            private: repo.private,
            defaultBranch: repo.defaultBranch,
          }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to associate repository");
      }

      onSelect(repo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to associate repository");
    }
  };

  // Search when debounced query changes
  useEffect(() => {
    if (debouncedQuery) {
      searchRepositories(debouncedQuery);
    }
  }, [debouncedQuery, projectId, searchRepositories]);

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center gap-2">
        <Input
          type="text"
          placeholder="Search repositories..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1"
        />
        {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
      </div>

      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}

      <div className="space-y-2">
        {repositories.map((repo) => (
          <Card
            key={repo.id}
            className="p-4 hover:bg-accent cursor-pointer transition-colors"
            onClick={() => handleSelect(repo)}
          >
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium">{repo.name}</h3>
                  {repo.private ? (
                    <Lock className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <Globe className="w-4 h-4 text-muted-foreground" />
                  )}
                </div>
                {repo.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {repo.description}
                  </p>
                )}
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  {repo.language && (
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-primary" />
                      {repo.language}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Star className="w-4 h-4" />
                    {repo.stars}
                  </span>
                </div>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelect(repo);
                }}
              >
                Select
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
} 