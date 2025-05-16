import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";
import prisma from "@/lib/prisma";
import { z } from "zod";

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.email) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const profileSchema = z.object({
      name: z.string().min(1).max(100).transform((val) => val.trim()),
      email: z.string().email().transform((val) => val.trim().toLowerCase()),
    });
    let validated;
    try {
      validated = profileSchema.parse(body);
    } catch (err) {
      return new NextResponse("Invalid input", { status: 400 });
    }
    const { name, email } = validated;

    if (!name || !email) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    const user = await prisma.user.update({
      where: {
        email: session.user.email,
      },
      data: {
        name,
        email,
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    return new NextResponse("Internal error", { status: 500 });
  }
} 