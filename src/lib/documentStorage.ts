import fs from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

// For DigitalOcean Spaces (S3-compatible)
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

const USE_SPACES = process.env.NODE_ENV === 'production' && !!process.env.DO_SPACES_KEY;

const LOCAL_BASE = path.join(process.cwd(), 'public', 'uploads', 'projects');

// S3/Spaces config
const spacesConfig = {
  region: process.env.DO_SPACES_REGION,
  endpoint: process.env.DO_SPACES_ENDPOINT,
  credentials: {
    accessKeyId: process.env.DO_SPACES_KEY || '',
    secretAccessKey: process.env.DO_SPACES_SECRET || '',
  },
};
const BUCKET = process.env.DO_SPACES_BUCKET;

const s3 = USE_SPACES ? new S3Client(spacesConfig) : null;

export async function saveDocument({
  projectId,
  file,
  originalName,
  mimeType,
}: {
  projectId: string;
  file: Buffer;
  originalName: string;
  mimeType: string;
}): Promise<{ filename: string; url: string; size: number }> {
  const ext = path.extname(originalName) || '.md';
  const filename = uuidv4() + ext;
  const size = file.length;

  if (USE_SPACES && s3) {
    const key = `projects/${projectId}/documents/${filename}`;
    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: file,
        ContentType: mimeType,
        ACL: 'private',
      })
    );
    const url = `${process.env.DO_SPACES_PUBLIC_URL}/${key}`;
    return { filename, url, size };
  } else {
    const dir = path.join(LOCAL_BASE, projectId, 'documents');
    await fs.mkdir(dir, { recursive: true });
    const filePath = path.join(dir, filename);
    await fs.writeFile(filePath, file);
    const url = `/uploads/projects/${projectId}/documents/${filename}`;
    return { filename, url, size };
  }
}

export async function getDocument({
  projectId,
  filename,
}: {
  projectId: string;
  filename: string;
}): Promise<Buffer> {
  if (USE_SPACES && s3) {
    const key = `projects/${projectId}/documents/${filename}`;
    const { Body } = await s3.send(
      new GetObjectCommand({ Bucket: BUCKET, Key: key })
    );
    // Body is a stream, convert to Buffer
    const chunks: Buffer[] = [];
    for await (const chunk of Body as unknown as AsyncIterable<Buffer>) {
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  } else {
    const filePath = path.join(LOCAL_BASE, projectId, 'documents', filename);
    return await fs.readFile(filePath);
  }
}

export function getDocumentUrl({ projectId, filename }: { projectId: string; filename: string }): string {
  if (USE_SPACES) {
    return `${process.env.DO_SPACES_PUBLIC_URL}/projects/${projectId}/documents/${filename}`;
  } else {
    return `/uploads/projects/${projectId}/documents/${filename}`;
  }
}

export async function deleteDocument({
  projectId,
  filename,
}: {
  projectId: string;
  filename: string;
}): Promise<void> {
  if (USE_SPACES && s3) {
    const key = `projects/${projectId}/documents/${filename}`;
    await s3.send(
      new DeleteObjectCommand({
        Bucket: BUCKET,
        Key: key,
      })
    );
  } else {
    const filePath = path.join(LOCAL_BASE, projectId, 'documents', filename);
    try {
      await fs.unlink(filePath);
    } catch (err: unknown) {
      if (typeof err === 'object' && err !== null && 'code' in err && (err as { code?: string }).code === 'ENOENT') {
        // Ignore file not found
      } else {
        throw err;
      }
    }
  }
} 