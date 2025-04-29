"use client"

import { useSession } from "next-auth/react"
import { redirect } from "next/navigation"
import { UserSettingsForm } from "@/components/settings/user-settings-form"

export default function SettingsPage() {
  const { data: session } = useSession({
    required: true,
    onUnauthenticated() {
      redirect("/auth/signin")
    },
  })

  if (!session?.user) {
    return null
  }

  return (
    <div className="container max-w-2xl py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account settings and preferences
        </p>
      </div>
      <UserSettingsForm user={session.user} />
    </div>
  )
} 