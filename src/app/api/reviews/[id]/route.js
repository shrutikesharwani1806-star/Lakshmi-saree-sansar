import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { tryConnectDatabase } from "@/lib/mongodb";
import { getSessionUser } from "@/lib/auth";
import { ensureStoreConfig } from "@/lib/storeServer";
import Review from "@/models/Review";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export async function DELETE(request, { params }) {
  try {
    const session = await getSessionUser(request);
    if (!session?.id || session.role !== "admin") {
      return NextResponse.json(
        { ok: false, error: "Admin access required to delete reviews." },
        { status: 403 }
      );
    }

    const dbStatus = await tryConnectDatabase();
    if (!dbStatus.connected) {
      return NextResponse.json(
        { ok: false, dbConnected: false, error: "MongoDB database unavailable." },
        { status: 503 }
      );
    }

    const adminUser = mongoose.Types.ObjectId.isValid(session.id)
      ? await User.findById(session.id).select("role")
      : null;
    if (!adminUser || adminUser.role !== "admin") {
      return NextResponse.json(
        { ok: false, error: "Admin account no longer active." },
        { status: 403 }
      );
    }

    const { id } = await params;
    await Review.deleteOne({ reviewId: id });
    const config = await ensureStoreConfig();
    if (!config.deletedReviewIds.includes(id)) {
      config.deletedReviewIds.push(id);
      await config.save();
    }

    return NextResponse.json({ ok: true, dbConnected: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Could not delete review." },
      { status: 500 }
    );
  }
}
