import { NextResponse } from "next/server";
import { tryConnectDatabase } from "@/lib/mongodb";
import { getSessionUser } from "@/lib/auth";
import { listLocalUsers, updateLocalUserRole } from "@/lib/localFallbackDb";
import User from "@/models/User";

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { ok: false, error: "Admin access required." },
        { status: 403 }
      );
    }

    const dbStatus = await tryConnectDatabase();
    if (!dbStatus.connected) {
      return NextResponse.json({
        ok: true,
        dbConnected: false,
        users: listLocalUsers(),
      });
    }

    const list = await User.find({})
      .select("name email phone role createdAt lastLoginAt")
      .sort({ createdAt: 1 });

    return NextResponse.json({
      ok: true,
      dbConnected: true,
      users: list.map((u) => ({
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        phone: u.phone,
        role: u.role,
        createdAt: u.createdAt,
        lastLoginAt: u.lastLoginAt,
      })),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to fetch users." },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { ok: false, error: "Admin access required." },
        { status: 403 }
      );
    }

    const { userId, role } = await request.json();
    if (!userId || !["admin", "user"].includes(role)) {
      return NextResponse.json(
        { ok: false, error: "Valid userId and role ('admin' or 'user') are required." },
        { status: 400 }
      );
    }

    const dbStatus = await tryConnectDatabase();
    if (!dbStatus.connected) {
      const res = updateLocalUserRole(userId, role);
      if (!res.ok) {
        return NextResponse.json(
          { ok: false, error: res.error },
          { status: res.status || 400 }
        );
      }
      return NextResponse.json({ ok: true, dbConnected: false, user: res.user });
    }

    if (role === "user") {
      const adminCount = await User.countDocuments({ role: "admin" });
      const target = await User.findById(userId);
      if (target?.role === "admin" && adminCount <= 1) {
        return NextResponse.json(
          { ok: false, error: "At least one Admin account must remain." },
          { status: 400 }
        );
      }
    }

    const updated = await User.findByIdAndUpdate(
      userId,
      { $set: { role } },
      { new: true }
    ).select("name email phone role createdAt lastLoginAt");

    if (!updated) {
      return NextResponse.json(
        { ok: false, error: "User not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      dbConnected: true,
      user: {
        id: updated._id.toString(),
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        role: updated.role,
        createdAt: updated.createdAt,
        lastLoginAt: updated.lastLoginAt,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to update user role." },
      { status: 500 }
    );
  }
}
