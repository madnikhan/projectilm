import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile, unlink, readFile } from "node:fs/promises";
import path from "node:path";

export const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
  "text/plain",
  "text/markdown",
]);

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

const UPLOAD_ROOT = path.join(process.cwd(), ".data", "uploads");

export function assertAllowedUpload(mimeType: string, sizeBytes: number) {
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    throw new Error("File type not allowed. Use images, PDF, or plain text/markdown.");
  }
  if (sizeBytes <= 0 || sizeBytes > MAX_UPLOAD_BYTES) {
    throw new Error("File exceeds the 8 MB upload limit.");
  }
}

export async function saveLocalUpload(args: {
  userId: string;
  fileName: string;
  mimeType: string;
  bytes: Buffer;
}): Promise<{ storagePath: string; sizeBytes: number }> {
  assertAllowedUpload(args.mimeType, args.bytes.length);

  const safeName = args.fileName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  const hash = createHash("sha1").update(args.bytes).digest("hex").slice(0, 10);
  const storagePath = path.posix.join(args.userId, `${Date.now()}-${hash}-${safeName || randomUUID()}`);
  const absolute = path.join(UPLOAD_ROOT, storagePath);

  await mkdir(path.dirname(absolute), { recursive: true });
  await writeFile(absolute, args.bytes);

  return { storagePath, sizeBytes: args.bytes.length };
}

export async function readLocalUpload(storagePath: string): Promise<Buffer> {
  const absolute = path.join(UPLOAD_ROOT, storagePath);
  return readFile(absolute);
}

export async function deleteLocalUpload(storagePath: string): Promise<void> {
  const absolute = path.join(UPLOAD_ROOT, storagePath);
  await unlink(absolute).catch(() => undefined);
}
