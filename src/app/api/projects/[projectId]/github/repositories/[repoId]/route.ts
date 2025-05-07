import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  request: Request,
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Extract projectId and repoId from URL path
    const pathParts = new URL(request.url).pathname.split('/');
    const projectId = pathParts[3]; // projects/[projectId]
    const repoId = pathParts[6]; // repositories/[repoId]

    // Check if user has access to the project
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { ownerId: session.user.id },
          { members: { some: { userId: session.user.id } } }
        ]
      }
    });

    if (!project) {
      return NextResponse.json(
        { error: "Project not found or access denied" },
        { status: 404 }
      );
    }

    // Delete the repository association
    await prisma.gitHubRepository.delete({
      where: {
        id: repoId,
        projectId,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error disconnecting repository:", error);
    return NextResponse.json(
      { error: "Failed to disconnect repository" },
      { status: 500 }
    );
  }
} 