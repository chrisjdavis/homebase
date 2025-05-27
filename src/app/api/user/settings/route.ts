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
    const avatar = formData.get("avatar") as File | null

    // Get current user
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        password: true,
        role: true,
        image: true,
      },
    })

    if (!user) {
      return new NextResponse("User not found", { status: 404 })
    }

    // If this is an avatar upload request, handle it separately
    if (avatar) {
      try {
        const avatarUrl = await uploadImage(avatar)
        const updatedUser = await prisma.user.update({
          where: { id: session.user.id },
          data: { image: avatarUrl },
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
          },
        })

        // Return the complete user object
        return NextResponse.json({
          user: {
            id: updatedUser.id,
            name: updatedUser.name,
            email: updatedUser.email,
            image: updatedUser.image,
            role: updatedUser.role,
          },
        }, {
          headers: {
            'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0',
          }
        })
      } catch (error) {
        console.error("Avatar upload error:", error)
        return new NextResponse("Failed to upload avatar", { status: 500 })
      }
    }

    // Handle profile updates
    const name = formData.get("name")
    const email = formData.get("email")
    const currentPassword = formData.get("currentPassword")
    const newPassword = formData.get("newPassword")
    const removeAvatar = formData.get("removeAvatar") === "true"

    // Only validate if we have profile fields to update
    if (name || email || currentPassword || newPassword || removeAvatar) {
      // Validate required fields
      if (!name || !email) {
        return new NextResponse("Name and email are required", { status: 400 })
      }

      // Zod validation for profile fields
      const settingsSchema = z.object({
        name: z.string().min(1).max(100).transform((val) => val.trim()),
        email: z.string().email().transform((val) => val.trim().toLowerCase()),
        currentPassword: z.string().optional(),
        newPassword: z.string().min(6).max(100).optional(),
      })

      try {
        const validated = settingsSchema.parse({ 
          name, 
          email,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        })

        // Verify email is not taken
        if (validated.email !== user.email) {
          const existingUser = await prisma.user.findUnique({
            where: { email: validated.email },
          })
          if (existingUser) {
            return new NextResponse("Email already taken", { status: 400 })
          }
        }

        // Handle password change
        let hashedPassword: string | undefined
        if (validated.newPassword && validated.currentPassword) {
          const isValidPassword = await compare(validated.currentPassword, user.password)
          if (!isValidPassword) {
            return new NextResponse("Invalid current password", { status: 400 })
          }
          hashedPassword = await hash(validated.newPassword, 12)
        }

        // Handle avatar removal
        let imageUpdate = {}
        if (removeAvatar) {
          imageUpdate = { image: null }
        }

        // Update user
        const updatedUser = await prisma.user.update({
          where: { id: session.user.id },
          data: {
            name: validated.name,
            email: validated.email,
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
      } catch (err) {
        if (err instanceof z.ZodError) {
          return new NextResponse(err.errors[0].message, { status: 400 })
        }
        throw err
      }
    }

    // If we get here, no valid fields were provided
    return new NextResponse("No valid fields to update", { status: 400 })
  } catch (error) {
    console.error("Settings update error:", error)
    return new NextResponse(
      error instanceof Error ? error.message : "Internal Error", 
      { status: 500 }
    )
  }
} 