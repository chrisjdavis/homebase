import { getServerSession } from "next-auth"
import { authConfig } from "@/auth.config"
import { redirect } from "next/navigation"
import AdminDashboardClient from "./AdminDashboardClient"

export default async function AdminDashboardPage() {
  const session = await getServerSession(authConfig)

  if (!session) {
    redirect("/login")
  }

  if (session.user.role !== "ADMIN" && session.user.role !== "OWNER") {
    redirect("/dashboard")
  }

  return <AdminDashboardClient />
} 