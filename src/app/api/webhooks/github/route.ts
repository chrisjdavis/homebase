import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';

// Verify GitHub webhook signature
function verifyGitHubWebhook(payload: string, signature: string, secret: string) {
  const hmac = crypto.createHmac('sha256', secret);
  const digest = hmac.update(payload).digest('hex');
  const calculatedSignature = `sha256=${digest}`;
  return crypto.timingSafeEqual(
    Buffer.from(calculatedSignature),
    Buffer.from(signature)
  );
}

export async function POST(req: Request) {
  try {
    const payload = await req.text();
    // Use lowercase header keys for lookup
    const event = req.headers.get('x-github-event') || req.headers.get('X-GitHub-Event') || '';
    const signature = req.headers.get('x-hub-signature-256') || req.headers.get('X-Hub-Signature-256') || '';
    const deliveryId = req.headers.get('x-github-delivery') || req.headers.get('X-GitHub-Delivery') || '';

    if (!event || !signature || !deliveryId) {
      return new NextResponse('Missing required headers', { status: 400 });
    }

    // Get repository details from the payload
    const webhookData = JSON.parse(payload);
    const repoFullName = webhookData.repository?.full_name;

    if (!repoFullName) {
      return new NextResponse('Missing repository information', { status: 400 });
    }

    // Find the repository in our database
    const repository = await prisma.gitHubRepository.findFirst({
      where: { fullName: repoFullName },
      include: { integration: true },
    });

    if (!repository || !repository.webhookSecret) {
      return new NextResponse('Repository not found or webhook not configured', { status: 404 });
    }

    // Verify webhook signature
    try {
      if (!verifyGitHubWebhook(payload, signature, repository.webhookSecret)) {
        return new NextResponse('Invalid signature', { status: 401 });
      }
    } catch (error) {
      return new NextResponse('Signature verification failed', { status: 401 });
    }

    // Store the webhook event
    await prisma.gitHubWebhook.create({
      data: {
        repositoryId: repository.id,
        event,
        payload: webhookData,
      },
    });

    // Handle different event types
    switch (event) {
      case 'push':
        // Handle push events: link commits to tasks by shortId
        const commits = webhookData.commits || [];
        for (const commit of commits) {
          const message = commit.message || '';
          // Match all shortId patterns (e.g., task-1, bug-2, story-3)
          const shortIdMatches = message.matchAll(/(task|bug|feature|improvement|story)-\d+/gi);
          for (const match of shortIdMatches) {
            const shortId = match[0].toLowerCase();
            // Find the task in this project with this shortId
            const task = await prisma.task.findFirst({
              where: {
                projectId: repository.projectId!,
                AND: [
                  { shortId: { equals: shortId } },
                ],
              },
            });
            if (task) {
              await prisma.taskCommit.upsert({
                where: {
                  taskId_commitSha: {
                    taskId: task.id,
                    commitSha: commit.id || commit.sha,
                  },
                },
                update: {
                  message,
                  url: commit.url || '',
                  author: commit.author?.name || commit.author?.username || '',
                },
                create: {
                  taskId: task.id,
                  commitSha: commit.id || commit.sha,
                  message,
                  url: commit.url || '',
                  author: commit.author?.name || commit.author?.username || '',
                },
              });
            }
          }
        }
        break;
      case 'pull_request':
        // Handle PR events
        break;
      case 'issues':
        // Handle issue events
        break;
      // Add more event handlers as needed
    }

    return new NextResponse('Webhook processed successfully', { status: 200 });
  } catch (error) {
    return new NextResponse('Internal server error', { status: 500 });
  }
} 