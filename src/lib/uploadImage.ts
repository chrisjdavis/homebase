import { writeFile, mkdir } from "fs/promises"
import { join } from "path"
import { randomUUID } from "crypto"
import { existsSync } from "fs"
// DigitalOcean Spaces (S3) imports
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3"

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

// S3 client for DigitalOcean Spaces
const s3 =
  process.env.NODE_ENV === "production"
    ? new S3Client({
        region: "us-east-1", // DigitalOcean Spaces default
        endpoint: process.env.DO_SPACE_ENDPOINT, // e.g. https://nyc3.digitaloceanspaces.com
        credentials: {
          accessKeyId: process.env.DO_SPACE_KEY!,
          secretAccessKey: process.env.DO_SPACE_SECRET!,
        },
      })
    : null;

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

  if (process.env.NODE_ENV === "production" && s3) {
    if (!process.env.DO_SPACE_ENDPOINT) {
      throw new Error("DO_SPACE_ENDPOINT is not defined in environment variables.");
    }
    // Upload to DigitalOcean Spaces
    const command = new PutObjectCommand({
      Bucket: process.env.DO_SPACE_BUCKET!,
      Key: filename,
      Body: buffer,
      ContentType: file.type,
      ACL: "public-read",
    })
    await s3.send(command)
    // Return the public URL for the uploaded file
    return `https://${process.env.DO_SPACE_BUCKET}.${process.env.DO_SPACE_ENDPOINT.replace('https://', '')}/${filename}`
  } else {
    // Local storage (development)
    const uploadsPath = await ensureUploadsDirectory()
    const filePath = join(uploadsPath, filename)
    await writeFile(filePath, buffer)
    return `/uploads/${filename}`
  }
} 