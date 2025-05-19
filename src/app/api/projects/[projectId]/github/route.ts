import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params;
    const session = await getServerSession();
    if (!session?.user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const integration = await prisma.gitHubIntegration.findFirst({
      where: { projectId },
    });

    if (!integration) {
      return NextResponse.json({ isConnected: false, integration: null });
    }

    return NextResponse.json({ isConnected: true, integration });
  } catch (error) {
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(
  request: Request,
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Extract projectId from URL path
    const pathParts = new URL(request.url).pathname.split('/');
    const projectId = pathParts[3]; // projects/[projectId]

    // Delete GitHub integration for the user and project only
    await prisma.gitHubIntegration.deleteMany({
      where: { userId: session.user.id, projectId },
    });

    // Also delete any repositories connected to this project
    await prisma.gitHubRepository.deleteMany({
      where: { projectId },
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return new NextResponse("Internal Server Error", { status: 500 });
  }
} 