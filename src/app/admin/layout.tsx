import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authConfig } from "@/auth.config"
import Link from "next/link"
import AdminNav from "../../components/admin-nav"
import { UserAvatar } from "@/components/user-avatar"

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
    <>
      {/* Left Navigation */}
      <div className="hidden md:block">
        <div className="fixed left-0 top-0 z-40 h-screen w-64 border-r bg-muted/40 flex flex-col gap-2">
          <div className="flex h-14 items-center border-b px-6">
            <a className="flex items-center gap-2 font-semibold" href="/admin">
              <span>Admin Dashboard</span>
            </a>
          </div>
          <div className="flex-1 overflow-auto">
            <AdminNav />
          </div>
        </div>
      </div>
      {/* Main Content */}
      <div className="flex flex-1 flex-col md:ml-64">
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container flex h-14 items-center px-6 sm:px-8 justify-between">
            <span className="font-bold">Admin</span>
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="text-blue-600 hover:underline text-sm font-medium">Back to App</Link>
              <UserAvatar user={session.user} />
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-auto">
          <div className="container py-6 px-6 sm:px-8">{children}</div>
        </main>
      </div>
    </>
  )
} 