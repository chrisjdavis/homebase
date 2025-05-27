import { getServerSession } from "next-auth"
import { authConfig } from "@/auth.config"
import { redirect } from "next/navigation"
import AuthenticatedClientLayout from "./AuthenticatedClientLayout"

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authConfig)

  if (!session) {
    redirect("/auth/signin")
  }

  return <AuthenticatedClientLayout session={session}>{children}</AuthenticatedClientLayout>
} 