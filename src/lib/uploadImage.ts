export async function uploadImage(file: File): Promise<string> {
  // For now, we'll use a simple base64 encoding
  // In production, you'd want to use a proper file storage service like S3
  const buffer = await file.arrayBuffer()
  const base64 = Buffer.from(buffer).toString('base64')
  return `data:${file.type};base64,${base64}`
} 