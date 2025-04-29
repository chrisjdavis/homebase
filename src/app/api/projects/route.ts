import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { authConfig } from "@/auth.config"
import { revalidatePath } from "next/cache"

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

const projectSchema = z.object({
  name: z.string().min(1, "Project name is required"),
  description: z.string().optional(),
})

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authConfig)

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const formData = await req.formData()
    const name = formData.get("name") as string
    const description = formData.get("description") as string | null
    const avatar = formData.get("avatar") as File | null

    // Validate the form data
    const validatedData = projectSchema.parse({ name, description })

    let avatarData: string | null = null

    // Process avatar if provided
    if (avatar) {
      if (!avatar.type.startsWith("image/")) {
        return new NextResponse("Invalid file type", { status: 400 })
      }

      if (avatar.size > MAX_FILE_SIZE) {
        return new NextResponse("File too large (max 5MB)", { status: 400 })
      }

      // Convert file to base64
      const bytes = await avatar.arrayBuffer()
      const buffer = Buffer.from(bytes)
      avatarData = `data:${avatar.type};base64,${buffer.toString("base64")}`
    }

    const project = await prisma.project.create({
      data: {
        name: validatedData.name,
        description: validatedData.description,
        avatarUrl: avatarData,
        status: "active",
        ownerId: session.user.id,
      },
    })

    revalidatePath("/projects")
    return NextResponse.json(project)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return new NextResponse(JSON.stringify(error.issues), { status: 422 })
    }

    console.error("Error creating project:", error)
    return new NextResponse(null, { status: 500 })
  }
}

export async function GET() {
  const session = await getServerSession(authConfig)

  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 })
  }

  const projects = await prisma.project.findMany({
    where: {
      ownerId: session.user.id,
    },
    orderBy: {
      updatedAt: "desc",
    },
  })

  return NextResponse.json(projects)
} 