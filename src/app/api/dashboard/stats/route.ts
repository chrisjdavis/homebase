import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authConfig } from "@/auth.config"
import { getDashboardStats } from "@/data/dashboard"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authConfig)
    console.log("Session in API route:", session) // Debug log

    if (!session) {
      return new NextResponse(
        JSON.stringify({ error: "No session found" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      )
    }

    if (!session.user) {
      return new NextResponse(
        JSON.stringify({ error: "No user in session" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      )
    }

    if (!session.user.id) {
      return new NextResponse(
        JSON.stringify({ 
          error: "No user ID in session",
          session: JSON.stringify(session, null, 2)
        }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      )
    }

    const stats = await getDashboardStats(session.user.id)
    return NextResponse.json(stats)
  } catch (error) {
    console.error("Dashboard stats error:", error)
    return new NextResponse(
      JSON.stringify({ error: "Failed to fetch dashboard stats", details: error instanceof Error ? error.message : String(error) }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    )
  }
} 