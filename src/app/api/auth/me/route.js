import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { tryConnectDatabase } from "@/lib/mongodb";
import { getSessionUser } from "@/lib/auth";
import { getLocalUserInfo } from "@/lib/localFallbackDb";
import User from "@/models/User";

export async function GET(request) {
  try {
    const session = await getSessionUser(request);
    const fullCheck = request?.nextUrl?.searchParams?.get("full") === "1";

    if (!session?.id && !fullCheck) {
      return NextResponse.json({
        ok: true,
        dbConnected: mongoose.connection.readyState === 1 ? true : null,
        user: null,
        userCount: null,
      });
    }

    const dbStatus = await tryConnectDatabase();

    if (!dbStatus.connected) {
      const info = getLocalUserInfo(session?.id);
      const fallbackSessionUser =
        info.user ||
        (session?.id
          ? {
              id: session.id,
              name: session.name,
              email: session.email,
              phone: session.phone,
              role: session.role === "admin" ? "admin" : "user",
            }
          : null);
      return NextResponse.json({
        ok: true,
        dbConnected: false,
        error: dbStatus.error,
        user: fallbackSessionUser,
        userCount: info.userCount,
      });
    }

    const userCount = await User.countDocuments();

    if (!session?.id) {
      return NextResponse.json({ ok: true, dbConnected: true, user: null, userCount });
    }

    const dbUser = await User.findById(session.id).select("name email phone role");
    if (!dbUser) {
      return NextResponse.json({ ok: true, dbConnected: true, user: null, userCount });
    }

    return NextResponse.json({
      ok: true,
      dbConnected: true,
      userCount,
      user: {
        id: dbUser._id.toString(),
        name: dbUser.name,
        email: dbUser.email,
        phone: dbUser.phone,
        role: dbUser.role === "admin" ? "admin" : "user",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, dbConnected: false, error: err.message, user: null, userCount: 0 },
      { status: 503 }
    );
  }
}
