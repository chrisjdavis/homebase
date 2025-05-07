import { writeFile, mkdir } from "fs/promises"
import { join } from "path"
import { randomUUID } from "crypto"
import { existsSync } from "fs"

interface UploadedFile {
  type: string;
  arrayBuffer(): Promise<ArrayBuffer>;
}

async function ensureUploadsDirectory() {
  const publicPath = join(process.cwd(), "public")
  const uploadsPath = join(publicPath, "uploads")
  
  if (!existsSync(uploadsPath)) {
    await mkdir(uploadsPath, { recursive: true })
  }
  
  return uploadsPath
}

export async function uploadImage(file: UploadedFile): Promise<string> {
  // Validate file type
  if (!file.type.startsWith('image/')) {
    throw new Error('Invalid file type. Only images are allowed.')
  }

  // Convert the file to a buffer
  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)

  // Get file extension from mime type
  const ext = file.type.split('/')[1]
  
  // Create unique filename
  const filename = `${randomUUID()}.${ext}`
  const uploadsPath = await ensureUploadsDirectory()
  const filePath = join(uploadsPath, filename)
  
  // Save the file
  await writeFile(filePath, buffer)
  
  // Return the URL path that will be stored in the database
  return `/uploads/${filename}`
} 