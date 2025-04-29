import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/lib/db"
import { hash, compare } from "bcrypt"
import { uploadImage } from "@/lib/uploadImage"

export async function PATCH(request: Request) {
  try {
    const session = await auth()

    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const formData = await request.formData()
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const currentPassword = formData.get("currentPassword") as string
    const newPassword = formData.get("newPassword") as string
    const avatar = formData.get("avatar") as File | null

    // Get current user
    const user = await db.user.findUnique({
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
    if (email !== user.email) {
      const existingUser = await db.user.findUnique({
        where: { email },
      })

      if (existingUser) {
        return new NextResponse("Email already taken", { status: 400 })
      }
    }

    // Handle password change
    let hashedPassword: string | undefined
    if (newPassword && currentPassword) {
      const isValidPassword = await compare(currentPassword, user.password)
      if (!isValidPassword) {
        return new NextResponse("Invalid current password", { status: 400 })
      }
      hashedPassword = await hash(newPassword, 12)
    }

    // Handle avatar upload
    let avatarUrl: string | undefined
    if (avatar) {
      avatarUrl = await uploadImage(avatar)
    }

    // Update user
    const updatedUser = await db.user.update({
      where: { id: session.user.id },
      data: {
        name,
        email,
        ...(hashedPassword && { password: hashedPassword }),
        ...(avatarUrl && { image: avatarUrl }),
      },
    })

    return NextResponse.json({
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        image: updatedUser.image,
      },
    })
  } catch (error) {
    console.error("[USER_SETTINGS_PATCH]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
} 