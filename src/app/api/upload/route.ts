import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authConfig } from "@/auth.config";
import { uploadImage } from "@/lib/uploadImage";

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

    // Use the new uploadImage logic
    const url = await uploadImage(file);

    return NextResponse.json({ url });
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
} 