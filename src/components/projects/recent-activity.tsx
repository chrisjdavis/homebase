"use client";

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { GitCommit, Plus, Edit, CheckCircle } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

interface ActivityItem {
  id: string;
  type: 'commit' | 'task_created' | 'task_updated' | 'task_completed';
  title: string;
  description?: string;
  timestamp: string;
  user: {
    name: string;
    avatarUrl?: string;
  };
  metadata?: {
    commitUrl?: string;
    taskId?: string;
  };
}

interface RecentActivityProps {
  projectId: string;
}

export function RecentActivity({ projectId }: RecentActivityProps) {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchActivity() {
      try {
        const response = await fetch(`/api/projects/${projectId}/activity`);
        if (!response.ok) {
          throw new Error('Failed to fetch activity');
        }
        const data = await response.json();
        setActivities(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    }

    fetchActivity();
  }, [projectId]);

  if (loading) {
    return <div className="animate-pulse space-y-4">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center space-x-4">
          <div className="h-10 w-10 rounded-full bg-gray-200" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/4 rounded bg-gray-200" />
            <div className="h-3 w-1/2 rounded bg-gray-200" />
          </div>
        </div>
      ))}
    </div>;
  }

  if (error) {
    return <div className="text-sm text-red-500">{error}</div>;
  }

  if (!activities.length) {
    return <div className="text-sm text-muted-foreground">No recent activity</div>;
  }

  const getActivityIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'commit':
        return <GitCommit className="h-4 w-4" />;
      case 'task_created':
        return <Plus className="h-4 w-4" />;
      case 'task_updated':
        return <Edit className="h-4 w-4" />;
      case 'task_completed':
        return <CheckCircle className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-4">
      {activities.map((activity) => (
        <div key={activity.id} className="flex items-start space-x-4">
          <Avatar className="h-8 w-8">
            <AvatarImage src={activity.user.avatarUrl} alt={activity.user.name} />
            <AvatarFallback>
              {activity.user.name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">
                {getActivityIcon(activity.type)}
              </span>
              <p className="text-sm font-medium">
                {activity.type === 'commit' ? (
                  <a
                    href={activity.metadata?.commitUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {activity.title}
                  </a>
                ) : (
                  activity.title
                )}
              </p>
            </div>
            {activity.description && (
              <p className="text-sm text-muted-foreground">
                {activity.description}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              {format(new Date(activity.timestamp), 'MMM d, yyyy h:mm a')}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
} 