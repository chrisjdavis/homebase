import { Card } from "@/components/ui/card"
import { ListChecks } from "lucide-react"
import { useDashboardStore } from "@/store/dashboard-store"

export function WorkSummaryCard() {
  const { stats, isLoading, error } = useDashboardStore()

  if (isLoading) {
    return (
      <Card className="relative p-8 pt-10 pb-14 rounded-2xl bg-background h-full animate-pulse">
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
      <Card className="relative p-8 pt-10 pb-14 rounded-2xl bg-background h-full">
        <div className="text-red-600">Failed to load work summary.</div>
      </Card>
    )
  }

  if (!stats) {
    return null
  }

  return (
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
  )
} 