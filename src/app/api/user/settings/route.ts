import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { prisma } from "@/lib/prisma"
import { hash, compare } from "bcrypt"
import { uploadImage } from "@/lib/uploadImage"
import { authOptions } from "@/lib/auth"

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

    console.log('Received form data:', {
      name,
      email,
      hasCurrentPassword: !!currentPassword,
      hasNewPassword: !!newPassword,
      hasAvatar: !!avatar,
      removeAvatar,
    })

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
    if (email !== user.email) {
      const existingUser = await prisma.user.findUnique({
        where: { email },
      })

      if (existingUser) {
        return new NextResponse("Email already taken", { status: 400 })
      }
    }

    // Handle password change only if both passwords are provided
    let hashedPassword: string | undefined
    if (newPassword && currentPassword) {
      const isValidPassword = await compare(currentPassword, user.password)
      if (!isValidPassword) {
        return new NextResponse("Invalid current password", { status: 400 })
      }
      hashedPassword = await hash(newPassword, 12)
    }

    // Handle avatar upload or removal
    let imageUpdate = {}
    if (removeAvatar) {
      console.log('Removing avatar')
      imageUpdate = { image: null }
    } else if (avatar) {
      console.log('Uploading avatar:', avatar.name, avatar.type, avatar.size)
      try {
        const avatarUrl = await uploadImage(avatar)
        console.log('Avatar uploaded successfully:', avatarUrl)
        imageUpdate = { image: avatarUrl }
      } catch (error) {
        console.error('Error uploading avatar:', error)
        return new NextResponse("Failed to upload avatar", { status: 500 })
      }
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name,
        email,
        ...(hashedPassword && { password: hashedPassword }),
        ...imageUpdate,
      },
    })

    console.log('User updated successfully:', {
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      image: updatedUser.image,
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
    console.error("[USER_SETTINGS_PATCH]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
} 