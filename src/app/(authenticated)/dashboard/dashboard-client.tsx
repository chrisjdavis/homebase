"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useQuery } from "@tanstack/react-query"
import { CheckCircle, Users, FolderKanban, Mail, ListChecks } from "lucide-react"
import useSWR from 'swr';
import Image from 'next/image';
import type { DashboardStats } from "@/types";

async function getDashboardStats() {
  const response = await fetch("/api/dashboard/stats")
  if (!response.ok) {
    throw new Error("Failed to fetch dashboard stats")
  }
  return response.json()
}

interface DashboardClientProps {
  initialStats: DashboardStats
  user: {
    name: string | null
    role?: string | null
  }
}

function format12Hour(time: string | null): string {
  if (!time) return '';
  // time is expected as 'HH:mm' or 'HH:mm:ss'
  const [hourStr, minuteStr] = time.split(":");
  let hour = parseInt(hourStr, 10);
  const minute = minuteStr;
  const ampm = hour >= 12 ? "pm" : "am";
  hour = hour % 12;
  if (hour === 0) hour = 12;
  return `${hour}:${minute} ${ampm}`;
}

const fetcher = (url: string) => fetch(url).then(res => res.json());

interface ActivityItem {
  id: string;
  type: string;
  title: string;
  description?: string;
  timestamp: string;
  user?: {
    name?: string;
    avatarUrl?: string;
  };
  metadata?: Record<string, unknown>;
}

function DashboardActivityCard() {
  const { data: activity, isLoading, error } = useSWR<ActivityItem[]>('/api/dashboard/activity', fetcher);

  if (isLoading) return <div className="p-4">Loading activity...</div>;
  if (error) return <div className="p-4 text-red-600">Failed to load activity.</div>;
  if (!activity || activity.length === 0) return <div className="p-4">No recent activity.</div>;

  return (
    <ul className="space-y-4">
      {activity.map((item) => (
        <li key={item.id} className="flex items-center gap-4">
          {item.user?.avatarUrl && (
            <Image src={item.user.avatarUrl} alt={item.user.name || 'avatar'} width={32} height={32} className="rounded-full" />
          )}
          <div>
            <div className="font-semibold">{item.title}</div>
            <div className="text-xs text-muted-foreground">{item.user?.name} &middot; {new Date(item.timestamp).toLocaleString()}</div>
            {item.description && <div className="text-sm text-muted-foreground mt-1">{item.description}</div>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function DashboardClient({ initialStats, user }: DashboardClientProps) {
  const { data: stats = initialStats } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: getDashboardStats,
    initialData: initialStats,
    refetchInterval: 30000, // Refetch every 30 seconds
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Welcome back, {user.name}</h1>
        <p className="text-muted-foreground">Here&apos;s what&apos;s happening with your projects</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
        <Card className="relative p-8 pt-10 pb-14 rounded-2xl bg-background h-full">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <ListChecks className="text-primary" />
              <span className="font-semibold text-lg">Work Summary (This Week)</span>
            </div>
          </div>
          <div className="flex justify-between items-end gap-8">
            <div className="text-center flex-1">
              <div className="text-4xl font-bold text-foreground">{stats.completedTasks}</div>
              <div className="text-sm text-muted-foreground">Completed Tasks</div>
            </div>
            <div className="text-center flex-1">
              <div className="text-4xl font-bold text-foreground">{stats.openTasks ?? 0}</div>
              <div className="text-sm text-muted-foreground">Open Tasks</div>
            </div>
            <div className="text-center flex-1">
              <div className="text-4xl font-bold text-foreground">{stats.totalCommitsThisWeek}</div>
              <div className="text-sm text-muted-foreground">Total Commits</div>
            </div>
          </div>
        </Card>

        <Card className="relative p-8 pt-10 pb-14 rounded-2xl shadow-lg bg-background h-full">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <Users className="text-primary" />
              <span className="font-semibold text-lg">Team &amp; Projects</span>
            </div>
          </div>
          <div className="flex justify-between items-end gap-8">
            <div className="text-center flex-1">
              <div className="text-4xl font-bold text-foreground">{stats.activeTeamMembers}</div>
              <div className="text-sm text-muted-foreground">Active Team Members</div>
            </div>
            <div className="text-center flex-1">
              <div className="text-4xl font-bold text-foreground">{stats.activeProjects}</div>
              <div className="text-sm text-muted-foreground">Active Projects</div>
            </div>
            <div className="text-center flex-1">
              <div className="text-4xl font-bold text-foreground">{stats.connectedGitHubRepos}</div>
              <div className="text-sm text-muted-foreground">Connected Repos</div>
            </div>
          </div>
        </Card>

        <Card className="relative p-8 pt-10 pb-14 rounded-2xl shadow-lg bg-background h-full">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <Mail className="text-primary" />
              <span className="font-semibold text-lg">Pending Invitations</span>
            </div>
            {stats.pendingInvitations === 0 && <CheckCircle className="text-green-500" />}
          </div>
          <div className="flex justify-center items-end gap-8">
            <div className="text-center flex-1">
              <div className="text-4xl font-bold text-foreground">{stats.pendingInvitations}</div>
              <div className="text-sm text-muted-foreground">Outstanding team invites</div>
            </div>
          </div>
        </Card>

        <Card className="relative p-8 pt-10 pb-14 rounded-2xl shadow-lg bg-background h-full">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <FolderKanban className="text-primary" />
              <span className="font-semibold text-lg">Project Pulses</span>
            </div>
          </div>
          <div className="space-y-4">
            {(() => {
              const pulses = Array.isArray(stats.projectPulses)
                ? stats.projectPulses
                : stats.projectPulses
                  ? [stats.projectPulses]
                  : [];
              return pulses.length > 0 ? (
                <ul className="space-y-2">
                  {pulses.map((pulse: { projectId: string; projectName: string; hasTodayRollup: boolean; pulseTime: string | null }) => (
                    <li key={pulse.projectId} className="flex items-center gap-4">
                      <span className="font-mono font-bold text-lg">{pulse.projectName}</span>
                      <span className={pulse.hasTodayRollup ? 'text-green-600' : 'text-yellow-600'}>
                        {pulse.hasTodayRollup
                          ? <span className="flex items-center gap-1">✓ Pulse Complete <CheckCircle className="inline-block h-5 w-5 text-green-500" /></span>
                          : <span>Scheduled for today{pulse.pulseTime ? ` at ${format12Hour(pulse.pulseTime.slice(0,5))}` : ''}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground">No projects found</p>
              );
            })()}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Your latest project updates</CardDescription>
        </CardHeader>
        <CardContent>
          <DashboardActivityCard />
        </CardContent>
      </Card>
    </div>
  )
} 