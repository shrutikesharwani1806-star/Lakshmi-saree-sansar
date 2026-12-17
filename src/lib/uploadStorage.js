import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import UploadedMedia from "@/models/UploadedMedia";

const UPLOADS_DIR = path.join(process.cwd(), "uploads");
const CLOUDINARY_FOLDER = "lakshmi-saree-sansar";

const MIME_TO_EXT = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const EXT_TO_MIME = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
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

export function getCloudinaryConfig() {
  const urlEnv = process.env.CLOUDINARY_URL || "";
  if (urlEnv.startsWith("cloudinary://")) {
    const match = urlEnv.match(/^cloudinary:\/\/([^:]+):([^@]+)@([^/?#]+)/);
    if (match) {
      return {
        apiKey: match[1].trim(),
        apiSecret: match[2].trim(),
        cloudName: match[3].trim(),
      };
    }
  }
  const cloudName = String(process.env.CLOUDINARY_CLOUD_NAME || "").trim();
  const apiKey = String(process.env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = String(process.env.CLOUDINARY_API_SECRET || "").trim();
  if (cloudName && apiKey && apiSecret) {
    return { cloudName, apiKey, apiSecret };
  }
  return null;
}

function signCloudinaryParams(params, apiSecret) {
  const paramString = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== "")
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return crypto.createHash("sha1").update(paramString + apiSecret).digest("hex");
}

async function uploadDataUrlToCloudinary(dataUrl, prefix, cfg) {
  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = `${sanitizePrefix(prefix)}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;

  const paramsToSign = {
    folder: CLOUDINARY_FOLDER,
    public_id: publicId,
    timestamp,
  };
  const signature = signCloudinaryParams(paramsToSign, cfg.apiSecret);

  const form = new FormData();
  form.append("file", dataUrl);
  form.append("api_key", cfg.apiKey);
  form.append("timestamp", String(timestamp));
  form.append("folder", CLOUDINARY_FOLDER);
  form.append("public_id", publicId);
  form.append("signature", signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/image/upload`,
    { method: "POST", body: form }
  );
  const data = await res.json();
  if (!res.ok || !data?.secure_url) {
    throw new Error(data?.error?.message || "Cloudinary upload failed.");
  }
  return data.secure_url;
}

export function extractCloudinaryPublicId(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return "";
  if (!imageUrl.includes("res.cloudinary.com") || !imageUrl.includes("/upload/")) {
    return "";
  }
  const afterUpload = imageUrl.split("/upload/")[1] || "";
  const cleaned = afterUpload.replace(/^v\d+\//, "").split("?")[0];
  return cleaned.replace(/\.[a-zA-Z0-9]+$/, "");
}

async function destroyCloudinaryImage(imageUrl, cfg) {
  const publicId = extractCloudinaryPublicId(imageUrl);
  if (!publicId || !cfg) return false;
  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = {
    invalidate: "true",
    public_id: publicId,
    timestamp,
  };
  const signature = signCloudinaryParams(paramsToSign, cfg.apiSecret);

  const form = new FormData();
  form.append("public_id", publicId);
  form.append("invalidate", "true");
  form.append("api_key", cfg.apiKey);
  form.append("timestamp", String(timestamp));
  form.append("signature", signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/image/destroy`,
    { method: "POST", body: form }
  );
  const data = await res.json().catch(() => ({}));
  return Boolean(res.ok && (data.result === "ok" || data.result === "not found"));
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

export async function deleteLocalAndMongoMedia(imageUrl) {
  const safeName = extractUploadedFilename(imageUrl);
  if (!safeName || safeName === "." || safeName === "..") {
    return false;
  }

  let deleted = false;
  try {
    const res = await UploadedMedia.deleteOne({ mediaId: safeName });
    if (res.deletedCount > 0) deleted = true;
  } catch {
    // ignore DB cleanup error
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

/**
 * Uploads images directly to Cloudinary (when CLOUDINARY_CLOUD_NAME is configured),
 * and deletes any corresponding file from `<projectRoot>/uploads/` and temp `UploadedMedia`.
 * Falls back to MongoDB UploadedMedia (`/api/media/<filename>`) only if Cloud Name is unset.
 */
export async function saveUploadedImage(rawSrc, prefix = "shop") {
  if (!rawSrc || typeof rawSrc !== "string") return "";

  const cloudinaryCfg = getCloudinaryConfig();

  // Promote existing `/uploads/...` or `/api/media/...` image to Cloudinary and clean local copy
  if (
    cloudinaryCfg &&
    (rawSrc.startsWith("/uploads/") || rawSrc.startsWith("/api/media/"))
  ) {
    const safeName = extractUploadedFilename(rawSrc);
    let buffer = null;
    let contentType = "image/jpeg";

    const localPath = safeName ? path.join(UPLOADS_DIR, safeName) : null;
    if (localPath && fs.existsSync(localPath)) {
      buffer = fs.readFileSync(localPath);
      const ext = path.extname(safeName).toLowerCase();
      contentType = EXT_TO_MIME[ext] || "image/jpeg";
    } else if (safeName) {
      const mediaDoc = await UploadedMedia.findOne({ mediaId: safeName }).lean();
      if (mediaDoc?.data) {
        buffer = Buffer.isBuffer(mediaDoc.data)
          ? mediaDoc.data
          : Buffer.from(mediaDoc.data.buffer || mediaDoc.data);
        contentType = mediaDoc.contentType || "image/jpeg";
      }
    }

    if (buffer) {
      const dataUrl = `data:${contentType};base64,${buffer.toString("base64")}`;
      const secureUrl = await uploadDataUrlToCloudinary(dataUrl, prefix, cloudinaryCfg);
      await deleteLocalAndMongoMedia(rawSrc);
      return secureUrl;
    }
    return rawSrc;
  }

  if (!rawSrc.startsWith("data:image/")) {
    return rawSrc;
  }

  if (cloudinaryCfg) {
    const secureUrl = await uploadDataUrlToCloudinary(rawSrc, prefix, cloudinaryCfg);
    return secureUrl;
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

  try {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
  } catch {
    // ignore read-only filesystem on Vercel
  }

  return `/api/media/${filename}`;
}

/**
 * Removes deleted, replaced, or 3-month expired images from Cloudinary,
 * MongoDB UploadedMedia, and local `<projectRoot>/uploads/`.
 */
export async function deleteUploadedImageFile(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return false;

  const cloudinaryCfg = getCloudinaryConfig();
  if (cloudinaryCfg && imageUrl.includes("res.cloudinary.com")) {
    try {
      return await destroyCloudinaryImage(imageUrl, cloudinaryCfg);
    } catch {
      return false;
    }
  }

  return deleteLocalAndMongoMedia(imageUrl);
}

export function getUploadFilePath(filename) {
  const safeName = path.basename(String(filename || ""));
  if (!safeName || safeName === "." || safeName === "..") {
    return null;
  }
  return path.join(UPLOADS_DIR, safeName);
}
