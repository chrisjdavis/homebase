import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getInstallationAccessToken } from '@/lib/services/github';
import crypto from 'crypto';

// Define a type for webhooks
type Webhook = { config?: { url?: string } };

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

    // Get the repo from the DB
    const repo = await prisma.gitHubRepository.findUnique({
      where: { id: repoId },
      include: { integration: true },
    });
    if (!repo || !repo.integration) {
      return NextResponse.json({ error: "Repository not found or not integrated" }, { status: 404 });
    }

    // Remove the webhook from GitHub if it exists
    if (repo.webhookId) {
      const installationId = repo.integration.installationId;
      const token = await getInstallationAccessToken(installationId);
      if (token) {
        const apiUrl = `https://api.github.com/repos/${repo.fullName}/hooks/${repo.webhookId}`;
        await fetch(apiUrl, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/vnd.github+json',
          },
        });
      }
    }

    // Clear the webhook fields in the DB
    await prisma.gitHubRepository.update({
      where: { id: repoId },
      data: {
        webhookId: null,
        webhookSecret: null,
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

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Extract projectId and repoId from URL path
    const pathParts = new URL(request.url).pathname.split('/');
    const projectId = pathParts[3];
    const repoId = pathParts[6];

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
      return NextResponse.json({ error: "Project not found or access denied" }, { status: 404 });
    }

    // Get the repo from the DB
    const repo = await prisma.gitHubRepository.findUnique({
      where: { id: repoId },
      include: { integration: true },
    });
    if (!repo || !repo.integration) {
      return NextResponse.json({ error: "Repository not found or not integrated" }, { status: 404 });
    }

    // Check if a webhook is already configured for this repo/project
    if (repo.webhookId && repo.webhookSecret) {
      return NextResponse.json({ error: "Webhook already configured for this repository in this project." }, { status: 400 });
    }

    // Determine the correct domain from environment
    const nodeEnv = process.env.NODE_ENV;
    let webhookDomain = '';
    if (nodeEnv === 'production') {
      webhookDomain = process.env.WEBHOOK_URL_PROD || '';
    } else {
      webhookDomain = process.env.WEBHOOK_URL_DEV || '';
    }
    if (!webhookDomain) {
      return NextResponse.json({ error: "Webhook domain not configured in environment" }, { status: 500 });
    }
    const webhookUrl = `${webhookDomain.replace(/\/$/, '')}/api/webhooks/github`;

    // Get installation access token
    const token = await getInstallationAccessToken(repo.integration.installationId);
    if (!token) {
      return NextResponse.json({ error: "Failed to get GitHub installation token" }, { status: 500 });
    }

    // Generate a random secret for the webhook
    const webhookSecret = crypto.randomBytes(32).toString('hex');

    // Call GitHub API to create webhook
    const apiUrl = `https://api.github.com/repos/${repo.fullName}/hooks`;
    const res = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'web',
        active: true,
        events: ['push'],
        config: {
          url: webhookUrl,
          content_type: 'json',
          insecure_ssl: '0',
          secret: webhookSecret,
        },
      }),
    });
    if (!res.ok) {
      const error = await res.json();
      return NextResponse.json({ error: error.message || 'Failed to create webhook', details: error }, { status: 500 });
    }
    const webhook = await res.json();

    // Save the webhook secret and webhook ID in the DB
    await prisma.gitHubRepository.update({
      where: { id: repoId },
      data: {
        webhookSecret,
        webhookId: webhook.id ? String(webhook.id) : null,
      },
    });
    return NextResponse.json({ success: true, webhook });
  } catch (error) {
    console.error("Error creating webhook:", error);
    return NextResponse.json({ error: "Failed to create webhook" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const pathParts = new URL(request.url).pathname.split('/');
    const projectId = pathParts[3];
    const repoId = pathParts[6];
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
      return NextResponse.json({ error: "Project not found or access denied" }, { status: 404 });
    }
    // Get the repo from the DB
    const repo = await prisma.gitHubRepository.findUnique({
      where: { id: repoId },
      include: { integration: true },
    });
    if (!repo || !repo.integration) {
      return NextResponse.json({ error: "Repository not found or not integrated" }, { status: 404 });
    }
    // Get installation access token
    const installationId = repo.integration.installationId;
    const token = await getInstallationAccessToken(installationId);
    if (!token) {
      return NextResponse.json({ error: "Failed to get GitHub installation token" }, { status: 500 });
    }
    // Fetch webhooks from GitHub
    const apiUrl = `https://api.github.com/repos/${repo.fullName}/hooks`;
    const res = await fetch(apiUrl, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github+json',
      },
    });
    if (!res.ok) {
      const error = await res.json();
      return NextResponse.json({ error: error.message || 'Failed to fetch webhooks', details: error }, { status: 500 });
    }
    const webhooks = await res.json();

    const nodeEnv = process.env.NODE_ENV;
    let allowedWebhookUrl = '';
    if (nodeEnv === 'production') {
      allowedWebhookUrl = (process.env.WEBHOOK_URL_PROD || '').replace(/\/$/, '') + '/api/webhooks/github';
    } else {
      allowedWebhookUrl = (process.env.WEBHOOK_URL_DEV || '').replace(/\/$/, '') + '/api/webhooks/github';
    }

    const filteredWebhooks = webhooks.filter(
      (hook: Webhook) => hook.config?.url === allowedWebhookUrl
    );

    return NextResponse.json({ success: true, webhooks: filteredWebhooks });
  } catch (error) {
    console.error("Error fetching webhooks:", error);
    return NextResponse.json({ error: "Failed to fetch webhooks" }, { status: 500 });
  }
} 