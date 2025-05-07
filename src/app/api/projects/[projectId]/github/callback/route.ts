import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { searchParams, pathname } = new URL(request.url);
    const projectId = pathname.split('/')[3]; // Extract projectId from URL path
    const code = searchParams.get("code");
    const state = searchParams.get("state");

    if (!code || !state || state !== projectId) {
      return new NextResponse("Invalid request", { status: 400 });
    }

    // Exchange code for access token
    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenData.access_token) {
      throw new Error("Failed to get access token");
    }

    // Get GitHub installation ID from the token response or user data
    // This is typically provided by GitHub App installations
    const installationId = parseInt(tokenData.installation_id || "0", 10);
    
    if (!installationId) {
      return new NextResponse("No installation ID provided", { status: 400 });
    }

    // Create or update GitHub integration
    await prisma.gitHubIntegration.upsert({
      where: {
        userId_projectId: {
          userId: session.user.id,
          projectId,
        },
      },
      update: {
        installationId,
      },
      create: {
        userId: session.user.id,
        projectId,
        installationId,
      },
    });

    // Redirect back to project settings
    return new Response(null, {
      status: 302,
      headers: {
        Location: `/projects/${projectId}/settings`,
      },
    });
  } catch (error) {
    console.error("Error in GitHub callback:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
} 