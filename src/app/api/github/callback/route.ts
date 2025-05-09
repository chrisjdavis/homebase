import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { GitHubService } from "@/lib/services/github";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const installationId = searchParams.get("installation_id");
    const state = searchParams.get("state"); // This is our projectId

    if (!installationId || !state) {
      return new NextResponse("Invalid request", { status: 400 });
    }

    const githubService = GitHubService.getInstance();
    
    // Verify the installation has the necessary permissions
    const isValid = await githubService.verifyInstallation(parseInt(installationId));
    
    if (!isValid) {
      return new NextResponse("Installation verification failed. Please ensure all required permissions are granted.", { status: 400 });
    }

    // Store GitHub integration
    await prisma.gitHubIntegration.upsert({
      where: {
        userId_projectId: {
          userId: session.user.id,
          projectId: state,
        },
      },
      update: {
        installationId: parseInt(installationId),
        updatedAt: new Date(),
      },
      create: {
        userId: session.user.id,
        projectId: state,
        installationId: parseInt(installationId),
      },
    });

    // Redirect back to project settings
    const redirectUrl = `/projects/${state}/settings?integration=success`;
    
    return new Response(null, {
      status: 302,
      headers: {
        Location: redirectUrl,
      },
    });
  } catch (error) {
    return new NextResponse("Internal Server Error", { status: 500 });
  }
} 