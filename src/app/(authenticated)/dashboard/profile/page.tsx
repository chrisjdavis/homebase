import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authConfig } from "@/auth.config"
import { Button } from "@/components/ui/button"
import { Settings } from "lucide-react"
import Link from "next/link"
import { ProfileForm } from "@/components/profile/profile-form"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

export default async function ProfilePage() {
  const session = await getServerSession(authConfig)
  
  if (!session?.user) {
    redirect("/auth/login")
  }

  return (
    <div className="container max-w-2xl py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Profile</h1>
          <p className="text-muted-foreground">
            View and manage your profile information
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/dashboard/settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Settings
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="flex-1 space-y-1">
              <h2 className="text-2xl font-semibold tracking-tight">
                Personal Information
              </h2>
              <p className="text-sm text-muted-foreground">
                Update your personal information and email address.
              </p>
            </div>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="pt-6">
          <ProfileForm user={session.user} />
        </CardContent>
      </Card>
    </div>
  )
} 