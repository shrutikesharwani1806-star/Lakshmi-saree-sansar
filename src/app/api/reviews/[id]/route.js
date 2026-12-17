import { NextResponse } from "next/server";
import { tryConnectDatabase } from "@/lib/mongodb";
import { getSessionUser } from "@/lib/auth";
import { deleteLocalReview } from "@/lib/localFallbackDb";
import { ensureStoreConfig } from "@/lib/storeServer";
import Review from "@/models/Review";

export async function DELETE(_request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { ok: false, error: "Admin access required to delete reviews." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const dbStatus = await tryConnectDatabase();
    if (!dbStatus.connected) {
      deleteLocalReview(id);
      return NextResponse.json({ ok: true, dbConnected: false });
    }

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
