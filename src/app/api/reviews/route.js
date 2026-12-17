import { NextResponse } from "next/server";
import { CUSTOMER_REVIEWS } from "@/data/catalog";
import { tryConnectDatabase } from "@/lib/mongodb";
import { addLocalReview, listLocalReviews } from "@/lib/localFallbackDb";
import { ensureStoreConfig } from "@/lib/storeServer";
import Review from "@/models/Review";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const dbStatus = await tryConnectDatabase();
    if (!dbStatus.connected) {
      return NextResponse.json({
        ok: true,
        dbConnected: false,
        reviews: listLocalReviews(),
      });
    }

    const [dbReviews, config] = await Promise.all([
      Review.find({}).sort({ createdAt: -1 }).lean(),
      ensureStoreConfig(),
    ]);

    const deletedIds = new Set(config.deletedReviewIds || []);
    const customList = dbReviews
      .filter((r) => !deletedIds.has(r.reviewId))
      .map((r) => ({
        id: r.reviewId,
        name: r.name,
        location: r.location,
        tag: r.tag,
        rating: r.rating,
        quote: r.quote,
      }));

    const baseList = CUSTOMER_REVIEWS.filter((r) => !deletedIds.has(r.id));

    return NextResponse.json({
      ok: true,
      dbConnected: true,
      reviews: [...customList, ...baseList],
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message, reviews: CUSTOMER_REVIEWS },
      { status: 503 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const quote = String(body.quote || "").trim();
    const location = String(body.location || "Dhanpuri").trim() || "Dhanpuri";
    const tag = String(body.tag || "Showroom Visit").trim() || "Showroom Visit";
    const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));

    if (!name || !quote) {
      return NextResponse.json(
        { ok: false, error: "Name and review message are required." },
        { status: 400 }
      );
    }

    const dbStatus = await tryConnectDatabase();
    if (!dbStatus.connected) {
      const review = addLocalReview({ name, location, tag, rating, quote });
      return NextResponse.json({ ok: true, dbConnected: false, review });
    }

    const reviewId = `rev-${Date.now()}`;
    const created = await Review.create({
      reviewId,
      name,
      location,
      tag,
      rating,
      quote,
    });

    return NextResponse.json({
      ok: true,
      dbConnected: true,
      review: {
        id: created.reviewId,
        name: created.name,
        location: created.location,
        tag: created.tag,
        rating: created.rating,
        quote: created.quote,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Could not save review." },
      { status: 500 }
    );
  }
}
