import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { uploadFile, UploadedFile } from "@/lib/uploadImage";
import prisma from "@/lib/prisma";

const MAX_SIZE = 2 * 1024 * 1024; // 2MB
const ALLOWED_TYPES = ["text/markdown", "text/x-markdown", "application/octet-stream"]; // Some browsers use octet-stream for .md
const ALLOWED_EXT = [".md"];

export async function POST(req: Request, { params }: { params: Promise<{ projectId: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
    const { projectId } = await params;
    if (!projectId) {
      return new NextResponse("Missing projectId", { status: 400 });
    }
    const formData = await req.formData();
    const file = formData.get("file") as File;
    if (!file) {
      return new NextResponse("No file provided", { status: 400 });
    }
    // Validate file type and extension
    const ext = file.name?.slice(file.name.lastIndexOf("."))?.toLowerCase();
    if (!ALLOWED_EXT.includes(ext)) {
      return new NextResponse("Only .md files are allowed", { status: 400 });
    }
    if (!ALLOWED_TYPES.includes(file.type) && ext !== ".md") {
      return new NextResponse("Invalid file type", { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return new NextResponse("File too large (max 2MB)", { status: 400 });
    }
    // Save file
    const uploadedUrl = await uploadFile(file as UploadedFile, {
      subdir: `uploads/projects/${projectId}/documents`,
      allowedTypes: ["text/", "application/octet-stream"],
    });
    // Create DB record
    const doc = await prisma.projectDocument.create({
      data: {
        projectId,
        uploadedById: session.user.id,
        filename: uploadedUrl.split("/").pop()!,
        originalName: file.name,
        mimeType: file.type,
        size: file.size,
      },
    });
    return NextResponse.json({
      id: doc.id,
      url: uploadedUrl,
      originalName: doc.originalName,
      createdAt: doc.createdAt,
      size: doc.size,
    });
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function GET(req: Request, { params }: { params: Promise<{ projectId: string }> }) {
  try {
    const { projectId } = await params;
    if (!projectId) {
      return new NextResponse("Missing projectId", { status: 400 });
    }
    const docs = await prisma.projectDocument.findMany({
      where: { projectId },
      orderBy: { createdAt: "desc" },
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
    return NextResponse.json(docs);
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
} 