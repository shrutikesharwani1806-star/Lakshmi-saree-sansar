import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/connectdb";
import { syncLocalDataToMongo } from "@/lib/localToMongoSync";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    const healthCheck = mongoose.connection.collection("_init");
    await healthCheck.insertOne({ initializedAt: new Date() });
    await syncLocalDataToMongo();
    return NextResponse.json({
      ok: true,
      connectedTo: mongoose.connection.name,
      message: `Connected to ${mongoose.connection.name}`,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err?.message || "Database connection failed.",
        hint: "Add 0.0.0.0/0 (Allow Access From Anywhere) under MongoDB Atlas -> Security -> Network Access.",
      },
      { status: 503 }
    );
  }
}
