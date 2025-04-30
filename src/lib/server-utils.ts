import { mkdir } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";

export async function ensureDirectoryExists(path: string) {
  if (!existsSync(path)) {
    await mkdir(path, { recursive: true });
  }
} 