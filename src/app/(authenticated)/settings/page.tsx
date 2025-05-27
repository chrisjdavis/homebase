import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { UserSettingsForm } from "@/components/settings/user-settings-form"
import { Suspense } from "react"

export default async function SettingsPage() {
  const session = await auth()
  
  if (!session?.user) {
    redirect("/auth/signin")
  }

  return (
    <div className="container max-w-2xl py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Account Settings</h1>
        <p className="text-muted-foreground">
          Manage your account settings and preferences
        </p>
      </div>
      <Suspense fallback={<div>Loading...</div>}>
        <UserSettingsForm user={session.user} />
      </Suspense>
    </div>
  )
} 