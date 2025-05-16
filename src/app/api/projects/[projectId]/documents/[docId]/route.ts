import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getDocumentUrl } from "@/lib/documentStorage";
import { getDocument } from "@/lib/documentStorage";
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

export async function GET(req: Request, { params }: { params: Promise<{ projectId: string, docId: string }> }) {
  try {
    const { projectId, docId } = await params;
    if (!projectId || !docId) {
      return new NextResponse("Missing projectId or docId", { status: 400 });
    }
    const doc = await prisma.projectDocument.findUnique({
      where: { id: docId },
      select: {
        id: true,
        originalName: true,
        filename: true,
        mimeType: true,
        size: true,
        createdAt: true,
        uploadedBy: { select: { id: true, name: true, email: true } },
      },
    });
    if (!doc) {
      return new NextResponse("Not found", { status: 404 });
    }
    // Get raw markdown content
    let content: string | null = null;
    try {
      const buffer = await getDocument({ projectId, filename: doc.filename });
      content = buffer.toString("utf-8");
    } catch (e) {
      content = null;
    }
    return NextResponse.json({ ...doc, content, url: getDocumentUrl({ projectId, filename: doc.filename }) });
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
} 