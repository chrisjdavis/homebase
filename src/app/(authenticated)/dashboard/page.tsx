import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authConfig } from "@/auth.config"
import { DashboardClient } from "./dashboard-client"
import { getDashboardStats } from "@/data/dashboard"

export default async function DashboardPage() {
  const session = await getServerSession(authConfig)

  if (!session?.user) {
    redirect("/auth/login")
  }

  const stats = await getDashboardStats(session.user.id)

  return <DashboardClient initialStats={stats} user={{ ...session.user, role: session.user.role }} />
} 