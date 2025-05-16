import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { prisma } from "@/lib/prisma"
import { hash, compare } from "bcryptjs"
import { uploadImage } from "@/lib/uploadImage"
import { authOptions } from "@/lib/auth"
import { z } from "zod"

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const formData = await request.formData()
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const currentPassword = formData.get("currentPassword") as string | null
    const newPassword = formData.get("newPassword") as string | null
    const avatar = formData.get("avatar") as File | null
    const removeAvatar = formData.get("removeAvatar") === "true"

    // Zod validation and normalization
    const settingsSchema = z.object({
      name: z.string().min(1).max(100).transform((val) => val.trim()),
      email: z.string().email().transform((val) => val.trim().toLowerCase()),
      currentPassword: z.string().min(6).max(100).optional().or(z.literal("")).transform((val) => val || undefined),
      newPassword: z.string().min(6).max(100).optional().or(z.literal("")).transform((val) => val || undefined),
    });
    let validated;
    try {
      validated = settingsSchema.parse({ name, email, currentPassword, newPassword });
    } catch (err) {
      return new NextResponse("Invalid input", { status: 400 })
    }
    // Use validated values
    const safeName = validated.name;
    const safeEmail = validated.email;
    const safeCurrentPassword = validated.currentPassword;
    const safeNewPassword = validated.newPassword;

    // Get current user
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        password: true,
        email: true,
      },
    })

    if (!user) {
      return new NextResponse("User not found", { status: 404 })
    }

    // Verify email is not taken
    if (safeEmail !== user.email) {
      const existingUser = await prisma.user.findUnique({
        where: { email: safeEmail },
      })
      if (existingUser) {
        return new NextResponse("Email already taken", { status: 400 })
      }
    }

    // Handle password change only if both passwords are provided
    let hashedPassword: string | undefined
    if (safeNewPassword && safeCurrentPassword) {
      const isValidPassword = await compare(safeCurrentPassword, user.password)
      if (!isValidPassword) {
        return new NextResponse("Invalid current password", { status: 400 })
      }
      hashedPassword = await hash(safeNewPassword, 12)
    }

    // Handle avatar upload or removal
    let imageUpdate = {}
    if (removeAvatar) {
      imageUpdate = { image: null }
    } else if (avatar) {
      try {
        const avatarUrl = await uploadImage(avatar)
        imageUpdate = { image: avatarUrl }
      } catch (error) {
        return new NextResponse("Failed to upload avatar", { status: 500 })
      }
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: safeName,
        email: safeEmail,
        ...(hashedPassword && { password: hashedPassword }),
        ...imageUpdate,
      },
    })

    return NextResponse.json({
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        image: updatedUser.image,
        role: updatedUser.role,
      },
    })
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 })
  }
} 