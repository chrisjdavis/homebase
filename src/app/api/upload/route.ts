import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authConfig } from "@/auth.config";
import { writeFile } from "fs/promises";
import { join } from "path";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return new NextResponse("No file provided", { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Create a unique filename
    const timestamp = Date.now();
    const filename = `${timestamp}-${file.name}`;
    const uploadDir = join(process.cwd(), "public", "uploads", session.user.id);
    const filepath = join(uploadDir, filename);

    // Ensure the upload directory exists
    await writeFile(filepath, buffer);

    // Return the public URL
    const url = `/uploads/${session.user.id}/${filename}`;

    return NextResponse.json({ url });
  } catch (error) {
    console.error("[UPLOAD] Error:", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 