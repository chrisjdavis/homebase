import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { GitHubService } from "@/lib/services/github";

export async function GET(
  req: Request,
  context: unknown
) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Ensure projectId is available
    const { params } = context as { params: { projectId: string } };
    const projectId = params?.projectId;
    if (!projectId) {
      return new NextResponse("Project ID is required", { status: 400 });
    }

    const githubService = GitHubService.getInstance();
    const installationUrl = await githubService.getInstallationUrl(projectId);

    return NextResponse.json({ url: installationUrl });
  } catch (error) {
    console.error("Error in GitHub authorize:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
} 