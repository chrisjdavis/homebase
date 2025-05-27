import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";
import prisma from "@/lib/prisma";
import { z } from "zod";

const profileSchema = z.object({
  name: z
    .string()
    .min(2, { message: "Name must be at least 2 characters" })
    .max(50, { message: "Name cannot be longer than 50 characters" })
    .transform((val) => val.trim()),
  email: z
    .string()
    .email({ message: "Please enter a valid email address" })
    .min(5, { message: "Email must be at least 5 characters" })
    .max(100, { message: "Email cannot be longer than 100 characters" })
    .transform((val) => val.trim().toLowerCase()),
});

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be logged in to update your profile" },
        { status: 401 }
      );
    }

    const body = await req.json();

    try {
      const { name, email } = profileSchema.parse(body);

      // Check if email is already taken by another user
      const existingUser = await prisma.user.findUnique({
        where: {
          email,
          NOT: {
            id: session.user.id
          }
        },
        select: { id: true }
      });

      if (existingUser) {
        return NextResponse.json(
          { error: "This email is already taken" },
          { status: 409 }
        );
      }

      // Update user profile
      const updatedUser = await prisma.user.update({
        where: {
          id: session.user.id
        },
        data: {
          name,
          email
        },
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          createdAt: true,
          updatedAt: true
        }
      });

      return NextResponse.json({
        message: "Profile updated successfully",
        user: updatedUser
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return NextResponse.json(
          { error: err.errors[0].message },
          { status: 400 }
        );
      }
      throw err;
    }
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
} 