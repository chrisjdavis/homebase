import { Card } from "@/components/ui/card"
import { FolderKanban, CheckCircle } from "lucide-react"
import { useDashboardStore } from "@/store/dashboard-store"

interface ProjectPulse {
  projectId: string
  projectName: string
  hasTodayRollup: boolean
  pulseTime: string | null
}

function format12Hour(time: string): string {
  const [hourStr, minuteStr] = time.split(":");
  let hour = parseInt(hourStr, 10);
  const minute = minuteStr;
  const ampm = hour >= 12 ? "pm" : "am";
  hour = hour % 12;
  if (hour === 0) hour = 12;
  return `${hour}:${minute} ${ampm}`;
}

export function ProjectPulsesCard() {
  const { stats, isLoading, error } = useDashboardStore()

  if (isLoading) {
    return (
      <Card className="relative p-8 pt-10 pb-14 rounded-2xl shadow-lg bg-background h-full animate-pulse">
        <div className="h-6 bg-muted rounded w-48 mb-8" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="h-6 bg-muted rounded w-32" />
              <div className="h-6 bg-muted rounded w-48" />
            </div>
          ))}
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="relative p-8 pt-10 pb-14 rounded-2xl shadow-lg bg-background h-full">
        <div className="text-red-600">Failed to load project pulses.</div>
      </Card>
    )
  }

  if (!stats) {
    return null
  }

  const pulses = Array.isArray(stats.projectPulses)
    ? stats.projectPulses
    : stats.projectPulses
      ? [stats.projectPulses]
      : [];

  return (
    <Card className="relative p-8 pt-10 pb-14 rounded-2xl shadow-lg bg-background h-full">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2">
          <FolderKanban className="text-primary" />
          <span className="font-semibold text-lg">Project Pulses</span>
        </div>
      </div>
      <div className="space-y-4">
        {pulses.length > 0 ? (
          <ul className="space-y-2">
            {pulses.map((pulse: ProjectPulse) => (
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
        )}
      </div>
    </Card>
  )
} 