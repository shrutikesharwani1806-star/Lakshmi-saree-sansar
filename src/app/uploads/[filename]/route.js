import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { tryConnectDatabase } from "@/lib/mongodb";
import { getUploadFilePath } from "@/lib/uploadStorage";
import UploadedMedia from "@/models/UploadedMedia";

export const dynamic = "force-dynamic";

const EXT_TO_MIME = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

export async function GET(_request, { params }) {
  try {
    const { filename } = await params;
    const safeName = path.basename(String(filename || ""));
    if (!safeName || safeName === "." || safeName === "..") {
      return NextResponse.json({ ok: false, error: "File not found." }, { status: 404 });
    }

    const filePath = getUploadFilePath(safeName);
    if (filePath && fs.existsSync(filePath)) {
      const ext = path.extname(filePath).toLowerCase();
      const contentType = EXT_TO_MIME[ext] || "application/octet-stream";
      const buffer = fs.readFileSync(filePath);
      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    // Fallback to MongoDB UploadedMedia so /uploads/... also works on Vercel
    const dbStatus = await tryConnectDatabase();
    if (dbStatus.connected) {
      const mediaDoc = await UploadedMedia.findOne({ mediaId: safeName }).lean();
      if (mediaDoc?.data) {
        const buffer = Buffer.isBuffer(mediaDoc.data)
          ? mediaDoc.data
          : Buffer.from(mediaDoc.data.buffer || mediaDoc.data);
        return new NextResponse(buffer, {
          status: 200,
          headers: {
            "Content-Type": mediaDoc.contentType || "image/jpeg",
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      }
    }

    return NextResponse.json({ ok: false, error: "File not found." }, { status: 404 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to read uploaded file." },
      { status: 500 }
    );
  }
}
