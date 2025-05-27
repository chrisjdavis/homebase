import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"
import { authConfig } from "@/auth.config"
import prisma from "@/lib/prisma"
import { writeFile, mkdir } from "fs/promises"
import { join } from "path"
import { nanoid } from "nanoid"

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authConfig)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be logged in to update your avatar" },
        { status: 401 }
      )
    }

    const formData = await req.formData()
    const file = formData.get("avatar") as File
    
    if (!file) {
      return NextResponse.json(
        { error: "No file uploaded" },
        { status: 400 }
      )
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "File must be an image (JPEG, PNG, etc.)" },
        { status: 400 }
      )
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File size must be less than 5MB" },
        { status: 400 }
      )
    }

    // Create uploads directory if it doesn't exist
    const uploadDir = join(process.cwd(), "public/uploads/avatars")
    try {
      await mkdir(uploadDir, { recursive: true })
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') {
        console.error("Failed to create upload directory:", error)
        return NextResponse.json(
          { error: "Server configuration error" },
          { status: 500 }
        )
      }
    }

    // Generate unique filename with proper extension
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg"
    const validExts = ["jpg", "jpeg", "png", "gif", "webp"]
    const safeExt = validExts.includes(ext) ? ext : "jpg"
    const filename = `${nanoid()}.${safeExt}`
    
    try {
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)

      // Save file
      const filepath = join(uploadDir, filename)
      await writeFile(filepath, buffer)

      // Update user avatar in database
      const avatarUrl = `/uploads/avatars/${filename}`
      const updatedUser = await prisma.user.update({
        where: {
          id: session.user.id
        },
        data: {
          image: avatarUrl
        },
        select: {
          id: true,
          name: true,
          email: true,
          image: true
        }
      })

      return NextResponse.json({
        message: "Avatar updated successfully",
        user: updatedUser
      })
    } catch (error) {
      console.error("Failed to save avatar:", error)
      return NextResponse.json(
        { error: "Failed to save avatar" },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error("Avatar upload error:", error)
    return NextResponse.json(
      { error: "Failed to process avatar upload" },
      { status: 500 }
    )
  }
} 