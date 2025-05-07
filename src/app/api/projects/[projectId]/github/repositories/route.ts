import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { GitHubService } from "@/lib/services/github";

interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  private: boolean;
  html_url: string;
  default_branch: string;
  language: string | null;
  stargazers_count: number;
}

// Schema for repository search
const searchQuerySchema = z.object({
  query: z.string().min(1, "Search query is required"),
});

// Schema for repository association
const associateRepoSchema = z.object({
  name: z.string(),
  fullName: z.string(),
  private: z.boolean(),
  defaultBranch: z.string().optional(),
});

// GET endpoint for searching repositories
export async function GET(
  request: Request,
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Extract projectId from URL path
    const pathParts = new URL(request.url).pathname.split('/');
    const projectId = pathParts[3]; // projects/[projectId]

    // Get the search query from URL params
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query");

    // Validate query
    const validatedData = searchQuerySchema.parse({ query });

    // Get project's GitHub integration
    const integration = await prisma.gitHubIntegration.findUnique({
      where: { projectId },
    });

    if (!integration) {
      return NextResponse.json(
        { error: "GitHub integration not found. Please install the GitHub App for this project." },
        { status: 404 }
      );
    }

    const githubService = GitHubService.getInstance();
    const repositories = await githubService.getRepositories(integration.installationId);

    // Filter repositories based on search query
    const searchQuery = validatedData.query.toLowerCase();
    const filteredRepos = repositories.filter((repo: GitHubRepository) => {
      const searchTerms = searchQuery.toLowerCase().split(' ');
      const repoName = repo.name.toLowerCase();
      const repoFullName = repo.full_name.toLowerCase();
      const repoDescription = (repo.description || '').toLowerCase();
      
      return searchTerms.every(term => 
        repoName.includes(term) || 
        repoFullName.includes(term) || 
        repoDescription.includes(term)
      );
    });

    return NextResponse.json({
      repositories: filteredRepos.map((repo: GitHubRepository) => ({
        id: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description,
        private: repo.private,
        url: repo.html_url,
        defaultBranch: repo.default_branch,
        language: repo.language,
        stars: repo.stargazers_count
      }))
    });
  } catch (error) {
    console.error("Error searching repositories:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid search query" },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to search repositories" },
      { status: 500 }
    );
  }
}

// POST endpoint for associating a repository with a project
export async function POST(
  request: Request,
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Extract projectId from URL path
    const pathParts = new URL(request.url).pathname.split('/');
    const projectId = pathParts[3]; // projects/[projectId]

    const body = await request.json();
    const validatedData = associateRepoSchema.parse(body);

    // Get project's GitHub integration
    const integration = await prisma.gitHubIntegration.findUnique({
      where: { projectId },
    });

    if (!integration) {
      return NextResponse.json(
        { error: "GitHub integration not found" },
        { status: 404 }
      );
    }

    // Check if repository is already associated with this project
    const existingRepo = await prisma.gitHubRepository.findFirst({
      where: {
        integrationId: integration.id,
        projectId,
      },
    });

    if (existingRepo) {
      return NextResponse.json(
        { error: "Project already has an associated repository" },
        { status: 400 }
      );
    }

    // Create the repository association
    const repository = await prisma.gitHubRepository.create({
      data: {
        name: validatedData.name,
        fullName: validatedData.fullName,
        private: validatedData.private,
        defaultBranch: validatedData.defaultBranch || "main",
        integration: {
          connect: { id: integration.id },
        },
        project: {
          connect: { id: projectId },
        },
      },
    });

    return NextResponse.json(repository);
  } catch (error) {
    console.error("Error associating repository:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid repository data" },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to associate repository" },
      { status: 500 }
    );
  }
} 