"use client"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Skeleton as _Skeleton } from "@/components/ui/skeleton"
import { AlertCircle } from "lucide-react"
import type { DashboardStats } from "@/types"
import { WorkSummaryCard } from "@/components/dashboard/WorkSummaryCard"
import { TeamProjectsCard } from "@/components/dashboard/TeamProjectsCard"
import { PendingInvitationsCard } from "@/components/dashboard/PendingInvitationsCard"
import { ProjectPulsesCard } from "@/components/dashboard/ProjectPulsesCard"
import { DashboardActivityCard } from "@/components/dashboard/DashboardActivityCard"
import { useDashboardStore } from "@/store/dashboard-store"
import { useDashboardRefresh } from "@/hooks/useDashboardRefresh"
import { useEffect } from "react"

interface DashboardClientProps {
  initialStats: DashboardStats
  user: {
    name: string | null
    role?: string | null
  }
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <div className="h-9 w-64 bg-muted rounded animate-pulse" />
        <div className="h-6 w-96 bg-muted rounded mt-2 animate-pulse" />
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-[200px] bg-muted rounded animate-pulse" />
        ))}
      </div>
      <div className="h-[400px] bg-muted rounded animate-pulse" />
    </div>
  )
}

function DashboardError({ error }: { error: Error }) {
  return (
    <Alert variant="destructive">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>Error</AlertTitle>
      <AlertDescription>
        Failed to load dashboard data: {error.message}
      </AlertDescription>
    </Alert>
  )
}

export function DashboardClient({ initialStats, user }: DashboardClientProps) {
  const { stats, isLoading, error, setStats } = useDashboardStore()
  useDashboardRefresh()

  // Initialize store with SSR data
  useEffect(() => {
    if (!stats) {
      setStats(initialStats)
    }
  }, [initialStats, stats, setStats])

  if (isLoading) return <DashboardSkeleton />
  if (error) return <DashboardError error={error} />
  if (!stats) return null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Welcome back, {user.name}</h1>
        <p className="text-muted-foreground">Here&apos;s what&apos;s happening with your projects</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
        <WorkSummaryCard />
        <TeamProjectsCard />
        <PendingInvitationsCard />
        <ProjectPulsesCard />
      </div>

      <DashboardActivityCard />
    </div>
  )
} 