import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { tryConnectDatabase } from "@/lib/mongodb";
import { getSessionUser } from "@/lib/auth";
import User from "@/models/User";

export const dynamic = "force-dynamic";

async function verifyDbAdmin(request) {
  const session = await getSessionUser(request);
  if (!session?.id || session.role !== "admin") {
    return null;
  }
  const dbStatus = await tryConnectDatabase();
  if (!dbStatus.connected) {
    return { error: "MongoDB database unavailable.", status: 503 };
  }
  if (!mongoose.Types.ObjectId.isValid(session.id)) {
    return null;
  }
  const adminUser = await User.findById(session.id).select("role");
  if (!adminUser || adminUser.role !== "admin") {
    return null;
  }
  return { session, adminUser };
}

export async function GET(request) {
  try {
    const auth = await verifyDbAdmin(request);
    if (!auth) {
      return NextResponse.json(
        { ok: false, error: "Admin access required." },
        { status: 403 }
      );
    }
    if (auth.error) {
      return NextResponse.json(
        { ok: false, error: auth.error },
        { status: auth.status || 503 }
      );
    }

    const list = await User.find({})
      .select("name email phone role createdAt lastLoginAt")
      .sort({ createdAt: 1 });

    return NextResponse.json(
      {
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
      },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to fetch users." },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const auth = await verifyDbAdmin(request);
    if (!auth) {
      return NextResponse.json(
        { ok: false, error: "Admin access required." },
        { status: 403 }
      );
    }
    if (auth.error) {
      return NextResponse.json(
        { ok: false, error: auth.error },
        { status: auth.status || 503 }
      );
    }

    const { userId, role } = await request.json();
    if (!userId || !["admin", "user"].includes(role)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Valid userId and role ('admin' or 'user') are required.",
        },
        { status: 400 }
      );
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

export async function DELETE(request) {
  try {
    const auth = await verifyDbAdmin(request);
    if (!auth) {
      return NextResponse.json(
        { ok: false, error: "Admin access required." },
        { status: 403 }
      );
    }
    if (auth.error) {
      return NextResponse.json(
        { ok: false, error: auth.error },
        { status: auth.status || 503 }
      );
    }

    const { userId } = await request.json();
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { ok: false, error: "Valid userId is required." },
        { status: 400 }
      );
    }

    if (String(auth.session.id) === String(userId)) {
      return NextResponse.json(
        { ok: false, error: "You cannot delete your own active Admin account." },
        { status: 400 }
      );
    }

    const target = await User.findById(userId);
    if (!target) {
      return NextResponse.json(
        { ok: false, error: "User not found." },
        { status: 404 }
      );
    }

    if (target.role === "admin") {
      const adminCount = await User.countDocuments({ role: "admin" });
      if (adminCount <= 1) {
        return NextResponse.json(
          { ok: false, error: "At least one Admin account must remain." },
          { status: 400 }
        );
      }
    }

    await User.deleteOne({ _id: target._id });
    return NextResponse.json({ ok: true, dbConnected: true, deletedId: userId });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to delete user." },
      { status: 500 }
    );
  }
}
