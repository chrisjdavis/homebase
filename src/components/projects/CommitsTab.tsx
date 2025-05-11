"use client";

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { Loader2, User } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';

interface Commit {
  sha: string;
  commit: {
    message: string;
    author: {
      name: string;
      date: string;
    };
  };
  author: {
    avatar_url: string;
    login: string;
  } | null;
  html_url: string;
}

interface CommitsTabProps {
  projectId: string;
}

export function CommitsTab({ projectId }: CommitsTabProps) {
  const [commits, setCommits] = useState<Commit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCommits() {
      try {
        const response = await fetch(`/api/projects/${projectId}/github/commits`);
        if (!response.ok) {
          throw new Error('Failed to fetch commits');
        }
        const data = await response.json();
        setCommits(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    }

    fetchCommits();
  }, [projectId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 text-red-500">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {commits.map((commit) => (
        <div
          key={commit.sha}
          className="group border border-border bg-card/80 rounded-lg p-5 transition-shadow hover:shadow-lg flex flex-col gap-2"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar className="w-9 h-9">
                <AvatarImage
                  src={commit.author?.avatar_url}
                  alt={commit.author?.login || commit.commit.author.name}
                />
                <AvatarFallback>
                  <User className="w-6 h-6" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <a
                  href={commit.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-primary hover:underline break-words"
                >
                  {commit.commit.message}
                </a>
                <div className="text-xs text-muted-foreground mt-1 truncate">
                  <span className="font-mono text-xs text-accent-foreground/80">{commit.sha.slice(0, 7)}</span>
                  <span className="mx-2">•</span>
                  {commit.author?.login || commit.commit.author.name}
                  <span className="mx-2">•</span>
                  {format(new Date(commit.commit.author.date), 'MMM d, yyyy')}
                </div>
              </div>
            </div>
            <a
              href={commit.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-blue-500 underline opacity-80 group-hover:opacity-100 ml-2 whitespace-nowrap"
            >
              View
            </a>
          </div>
        </div>
      ))}
    </div>
  );
} 