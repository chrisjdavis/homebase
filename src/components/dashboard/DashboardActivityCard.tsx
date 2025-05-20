import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useDashboardStore } from "@/store/dashboard-store"
import type { DashboardActivity } from "@/types"
import { formatDistanceToNow } from "date-fns"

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
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium leading-none">
                {item.user?.name || 'Unknown user'}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              {item.action} in {item.project.name}
            </p>
            {item.details && (
              <p className="text-sm text-muted-foreground mt-1">
                {item.details}
              </p>
            )}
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