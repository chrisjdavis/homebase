import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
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
    const headersList = await headers();
    
    // Get GitHub event headers
    const event = headersList.get('x-github-event') || '';
    const signature = headersList.get('x-hub-signature-256') || '';
    const deliveryId = headersList.get('x-github-delivery') || '';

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
        // Handle push events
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
    console.error('Webhook processing error:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
} 