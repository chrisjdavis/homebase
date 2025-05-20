import { Card } from "@/components/ui/card"
import { Mail, CheckCircle } from "lucide-react"
import { useDashboardStore } from "@/store/dashboard-store"

export function PendingInvitationsCard() {
  const { stats, isLoading, error } = useDashboardStore()

  if (isLoading) {
    return (
      <Card className="relative p-8 pt-10 pb-14 rounded-2xl shadow-lg bg-background h-full animate-pulse">
        <div className="h-6 bg-muted rounded w-48 mb-8" />
        <div className="flex justify-center items-end gap-8">
          <div className="text-center flex-1">
            <div className="h-10 bg-muted rounded w-16 mx-auto mb-2" />
            <div className="h-4 bg-muted rounded w-32 mx-auto" />
          </div>
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="relative p-8 pt-10 pb-14 rounded-2xl shadow-lg bg-background h-full">
        <div className="text-red-600">Failed to load invitations.</div>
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
          <Mail className="text-primary" />
          <span className="font-semibold text-lg">Pending Invitations</span>
        </div>
        {stats.pendingInvitations === 0 && <CheckCircle data-testid="check-circle-icon" className="text-green-500" />}
      </div>
      <div className="flex justify-center items-end gap-8">
        <div className="text-center flex-1">
          <div className="text-4xl font-bold text-foreground">{stats.pendingInvitations}</div>
          <div className="text-sm text-muted-foreground">Outstanding team invites</div>
        </div>
      </div>
    </Card>
  )
} 