import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { authConfig } from "@/auth.config"
import { revalidatePath } from "next/cache"
import { authOptions } from "@/lib/auth"
import { ProjectService } from "@/lib/services/project.service"
import { ValidationError, APIError } from "@/lib/errors"

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

const projectSchema = z.object({
  name: z.string().min(1, "Project name is required"),
  description: z.string().optional(),
})

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const formData = await req.formData()
    const name = formData.get("name") as string
    const description = formData.get("description") as string | null

    // Validate input
    const validatedData = projectSchema.parse({
      name,
      description: description || undefined,
    })

    const project = await ProjectService.createProject({
      ...validatedData,
      ownerId: session.user.id,
    })

    return NextResponse.json(project)
  } catch (error) {
    console.error("Error creating project:", error)
    
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }
    
    if (error instanceof APIError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status || 500 }
      )
    }

    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 500 }
    )
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    console.log("Fetching projects for user:", session.user.id)
    const projects = await ProjectService.getUserProjects(session.user.id)
    console.log("Projects found:", projects)
    
    return NextResponse.json(projects)
  } catch (error) {
    console.error("Error fetching projects:", error)
    return NextResponse.json(
      { error: "Failed to fetch projects" },
      { status: 500 }
    )
  }
} 