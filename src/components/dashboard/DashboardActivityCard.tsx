import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useDashboardStore } from "@/store/dashboard-store"
import type { DashboardActivity } from "@/types"
import { formatDistanceToNow } from "date-fns"
import { GitCommit, Plus, Edit, CheckCircle } from "lucide-react"

function getActivityIcon(type: string) {
  switch (type) {
    case 'commit':
      return <GitCommit className="h-4 w-4" />;
    case 'task_created':
      return <Plus className="h-4 w-4" />;
    case 'task_updated':
      return <Edit className="h-4 w-4" />;
    case 'task_completed':
      return <CheckCircle className="h-4 w-4" />;
    default:
      return null;
  }
}

function ActivityList() {
  const { stats, isLoading, error } = useDashboardStore()

  if (isLoading) return <div className="p-4">Loading activity...</div>
  if (error) return <div className="p-4 text-red-600">Failed to load activity.</div>
  if (!stats?.recentActivity || stats.recentActivity.length === 0) return <div className="p-4">No recent activity.</div>

  return (
    <ul className="space-y-4">
      {stats.recentActivity.map((item: DashboardActivity) => (
        <li key={item.id} className="flex items-start gap-4">
          <Avatar className="h-8 w-8">
            <AvatarImage src={item.user?.image || undefined} />
            <AvatarFallback>
              {item.user?.name?.charAt(0) || '?'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">
                {getActivityIcon(item.type)}
              </span>
              <p className="text-sm font-medium">
                {item.type === 'commit' ? (
                  <a
                    href={item.metadata?.commitUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {item.title}
                  </a>
                ) : (
                  item.title
                )}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
              </p>
            </div>
            {item.description && (
              <p className="text-sm text-muted-foreground">
                {item.description}
              </p>
            )}
            <p className="text-sm text-muted-foreground">
              in {item.project.name}
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}

export function DashboardActivityCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Your latest project updates</CardDescription>
      </CardHeader>
      <CardContent>
        <ActivityList />
      </CardContent>
    </Card>
  )
} 