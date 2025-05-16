import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authConfig } from "@/auth.config"
import { getDashboardStats } from "@/data/dashboard"

export async function GET() {
  const session = await getServerSession(authConfig)

  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 })
  }

  const stats = await getDashboardStats(session.user.id)
  return NextResponse.json({ ...stats, serverTime: new Date().toISOString() })
} 