import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authConfig } from "@/auth.config"

interface DashboardLayoutProps {
  children: React.ReactNode
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  const session = await getServerSession(authConfig)

  if (!session?.user) {
    redirect("/auth/login")
  }

  return (
    <div className="container">
      {children}
    </div>
  )
} 