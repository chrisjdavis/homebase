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
    <div className="space-y-4 p-4">
      {commits.map((commit) => (
        <Card key={commit.sha} className="p-4 hover:bg-gray-50 transition-colors">
          <a
            href={commit.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="block"
          >
            <div className="flex items-start gap-4">
              <Avatar className="w-10 h-10">
                <AvatarImage
                  src={commit.author?.avatar_url}
                  alt={commit.author?.login || commit.commit.author.name}
                />
                <AvatarFallback>
                  <User className="w-6 h-6" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-gray-900 truncate">
                  {commit.commit.message}
                </p>
                <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                  <span>{commit.author?.login || commit.commit.author.name}</span>
                  <span>•</span>
                  <span>
                    {format(new Date(commit.commit.author.date), 'MMM d, yyyy')}
                  </span>
                </div>
              </div>
            </div>
          </a>
        </Card>
      ))}
    </div>
  );
} 