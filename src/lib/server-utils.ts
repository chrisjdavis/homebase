import { mkdir } from "fs/promises";
import { existsSync } from "fs";

export async function ensureDirectoryExists(path: string) {
  if (!existsSync(path)) {
    await mkdir(path, { recursive: true });
  }
} 