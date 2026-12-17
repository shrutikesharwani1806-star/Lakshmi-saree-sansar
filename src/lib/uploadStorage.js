import fs from "node:fs";
import path from "node:path";
import UploadedMedia from "@/models/UploadedMedia";

const UPLOADS_DIR = path.join(process.cwd(), "uploads");

const MIME_TO_EXT = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function sanitizePrefix(prefix) {
  return (
    String(prefix || "shop")
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "shop"
  );
}

export function extractUploadedFilename(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return "";
  if (imageUrl.startsWith("/api/media/")) {
    return path.basename(imageUrl.slice("/api/media/".length).split("?")[0]);
  }
  if (imageUrl.startsWith("/uploads/")) {
    return path.basename(imageUrl.slice("/uploads/".length).split("?")[0]);
  }
  return "";
}

/**
 * Persists a base64 image data URL into MongoDB UploadedMedia (for Vercel + localhost persistence)
 * and mirrors to local `<projectRoot>/uploads/` when the filesystem is writable.
 * Returns `/api/media/<filename>`.
 */
export async function saveUploadedImage(rawSrc, prefix = "shop") {
  if (!rawSrc || typeof rawSrc !== "string") return "";
  if (!rawSrc.startsWith("data:image/")) {
    return rawSrc;
  }

  const match = rawSrc.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    return rawSrc;
  }

  const mime = match[1].toLowerCase();
  const base64Data = match[2];
  const ext = MIME_TO_EXT[mime] || "jpg";
  const filename = `${sanitizePrefix(prefix)}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)}.${ext}`;
  const buffer = Buffer.from(base64Data, "base64");

  // Save in MongoDB so image persists across Vercel serverless instances and reloads
  await UploadedMedia.findOneAndUpdate(
    { mediaId: filename },
    {
      $set: {
        mediaId: filename,
        contentType: mime,
        data: buffer,
        size: buffer.length,
      },
    },
    { upsert: true }
  );

  // Best-effort local disk mirror (read-only on Vercel is safely ignored)
  try {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
  } catch {
    // ignore read-only filesystem on Vercel
  }

  return `/api/media/${filename}`;
}

/**
 * Removes an uploaded image from BOTH MongoDB UploadedMedia and local `<projectRoot>/uploads/`
 * when deleted, replaced, or expired.
 */
export async function deleteUploadedImageFile(imageUrl) {
  const safeName = extractUploadedFilename(imageUrl);
  if (!safeName || safeName === "." || safeName === "..") {
    return false;
  }

  let deleted = false;
  try {
    const res = await UploadedMedia.deleteOne({ mediaId: safeName });
    if (res.deletedCount > 0) deleted = true;
  } catch {
    // ignore DB error during cleanup
  }

  try {
    const targetPath = path.join(UPLOADS_DIR, safeName);
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
      deleted = true;
    }
  } catch {
    // ignore missing or locked file
  }

  return deleted;
}

export function getUploadFilePath(filename) {
  const safeName = path.basename(String(filename || ""));
  if (!safeName || safeName === "." || safeName === "..") {
    return null;
  }
  return path.join(UPLOADS_DIR, safeName);
}
