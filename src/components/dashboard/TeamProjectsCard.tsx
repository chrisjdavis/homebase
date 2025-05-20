import { Card } from "@/components/ui/card"
import { Users } from "lucide-react"
import { useDashboardStore } from "@/store/dashboard-store"

export function TeamProjectsCard() {
  const { stats, isLoading, error } = useDashboardStore()

  if (isLoading) {
    return (
      <Card className="relative p-8 pt-10 pb-14 rounded-2xl shadow-lg bg-background h-full animate-pulse">
        <div className="h-6 bg-muted rounded w-48 mb-8" />
        <div className="flex justify-between items-end gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="text-center flex-1">
              <div className="h-10 bg-muted rounded w-16 mx-auto mb-2" />
              <div className="h-4 bg-muted rounded w-24 mx-auto" />
            </div>
          ))}
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="relative p-8 pt-10 pb-14 rounded-2xl shadow-lg bg-background h-full">
        <div className="text-red-600">Failed to load team and project stats.</div>
      </Card>
    )
  }

  if (!stats) {
    return null
  }

  return (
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
  )
} 