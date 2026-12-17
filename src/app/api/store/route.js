import { NextResponse } from "next/server";
import { tryConnectDatabase } from "@/lib/mongodb";
import { readAndPurgeStoreState } from "@/lib/storeServer";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
  "CDN-Cache-Control": "no-store",
  "Vercel-CDN-Cache-Control": "no-store",
};

export async function GET() {
  try {
    const dbStatus = await tryConnectDatabase();
    if (!dbStatus.connected) {
      return NextResponse.json(
        {
          ok: false,
          dbConnected: false,
          error:
            dbStatus.error ||
            "MongoDB database is temporarily unreachable. Retrying...",
        },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    const state = await readAndPurgeStoreState();
    return NextResponse.json(
      { ok: true, dbConnected: true, state },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        dbConnected: false,
        error: err.message || "Failed to load store state.",
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }
}
