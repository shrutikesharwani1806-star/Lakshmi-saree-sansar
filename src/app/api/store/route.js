import { NextResponse } from "next/server";
import { tryConnectDatabase } from "@/lib/mongodb";
import { readAndPurgeStoreState } from "@/lib/storeServer";
import { readAndPurgeLocalStoreState } from "@/lib/localFallbackDb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const dbStatus = await tryConnectDatabase();
    if (!dbStatus.connected) {
      const state = readAndPurgeLocalStoreState();
      return NextResponse.json({ ok: true, dbConnected: false, state });
    }
    const state = await readAndPurgeStoreState();
    return NextResponse.json({ ok: true, dbConnected: true, state });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to load store state." },
      { status: 503 }
    );
  }
}
