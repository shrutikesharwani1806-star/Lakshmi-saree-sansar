import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { tryConnectDatabase } from "@/lib/mongodb";
import { attachSessionCookie, generateJwt, MAX_AGE_SECONDS } from "@/lib/auth";
import { registerLocalUser } from "@/lib/localFallbackDb";
import User from "@/models/User";

function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "").slice(-10);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = normalizePhone(body.phone);
    const password = String(body.password || "");

    if (!name) {
      return NextResponse.json(
        { ok: false, error: "Please enter your name." },
        { status: 400 }
      );
    }
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (phone.length < 10) {
      return NextResponse.json(
        { ok: false, error: "Please enter a 10-digit mobile number." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { ok: false, error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const dbStatus = await tryConnectDatabase();

    if (!dbStatus.connected) {
      const localRes = await registerLocalUser({ name, email, phone, password });
      if (!localRes.ok) {
        return NextResponse.json(
          {
            ok: false,
            alreadyExists: localRes.status === 409,
            error: localRes.error,
          },
          { status: localRes.status || 400 }
        );
      }
      const token = generateJwt(localRes.user);
      const response = NextResponse.json({
        ok: true,
        dbConnected: false,
        role: localRes.user.role,
        user: localRes.user,
        token,
        tokenType: "Bearer",
        expiresIn: MAX_AGE_SECONDS,
      });
      attachSessionCookie(response, localRes.user, token);
      return response;
    }

    const existing = await User.findOne({
      $or: [{ email }, { phone }],
    });
    if (existing) {
      return NextResponse.json(
        {
          ok: false,
          alreadyExists: true,
          error: "Account already exists with this email or mobile number. Please sign in instead.",
        },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const existingUsersCount = await User.countDocuments();
    const role = existingUsersCount === 0 ? "admin" : "user";

    const created = await User.create({
      name,
      email,
      phone,
      passwordHash,
      role,
      lastLoginAt: new Date(),
    });

    const user = {
      id: created._id.toString(),
      name: created.name,
      email: created.email,
      phone: created.phone,
      role: created.role,
      loggedInAt: Date.now(),
    };

    const token = generateJwt(user);
    const response = NextResponse.json({
      ok: true,
      dbConnected: true,
      role: user.role,
      user,
      token,
      tokenType: "Bearer",
      expiresIn: MAX_AGE_SECONDS,
    });
    attachSessionCookie(response, user, token);
    return response;
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Registration failed." },
      { status: 500 }
    );
  }
}
