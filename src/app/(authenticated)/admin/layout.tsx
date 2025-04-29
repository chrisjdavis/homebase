import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authConfig } from "@/auth.config"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authConfig)

  if (!session) {
    redirect("/login")
  }

  if (session.user.role !== "ADMIN" && session.user.role !== "OWNER") {
    redirect("/dashboard")
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <div className="mr-4 flex">
            <a className="mr-6 flex items-center space-x-2" href="/admin">
              <span className="font-bold">Admin Dashboard</span>
            </a>
            <nav className="flex items-center space-x-6 text-sm font-medium">
              <a
                className="transition-colors hover:text-foreground/80 text-foreground"
                href="/admin/users"
              >
                Users
              </a>
              <a
                className="transition-colors hover:text-foreground/80 text-foreground"
                href="/admin/settings"
              >
                Settings
              </a>
              <a
                className="transition-colors hover:text-foreground/80 text-foreground"
                href="/admin/audit"
              >
                Audit Logs
              </a>
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  )
} 