import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDatabase();
    return NextResponse.json({
      ok: true,
      db: "connected",
      databaseName: mongoose.connection.name,
      message: `Connected to ${mongoose.connection.name} (MongoDB Atlas) successfully.`,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        db: "disconnected",
        error: err.message || "Could not connect to MongoDB Atlas.",
        hint: "Whitelist your public IP address (or 0.0.0.0/0) under MongoDB Atlas -> Security -> Network Access.",
      },
      { status: 503 }
    );
  }
}
