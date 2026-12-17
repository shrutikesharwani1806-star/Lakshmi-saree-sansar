import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { tryConnectDatabase } from "@/lib/mongodb";
import { attachSessionCookie, generateJwt, MAX_AGE_SECONDS } from "@/lib/auth";
import { loginLocalUser } from "@/lib/localFallbackDb";
import User from "@/models/User";

function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "").slice(-10);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const raw = String(body.identifier || "").trim();
    const password = String(body.password || "");

    if (!raw || !password) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please enter your email or mobile number and password.",
        },
        { status: 400 }
      );
    }

    const dbStatus = await tryConnectDatabase();

    if (!dbStatus.connected) {
      const localRes = await loginLocalUser({ identifier: raw, password });
      if (!localRes.ok) {
        return NextResponse.json(
          { ok: false, error: localRes.error },
          { status: localRes.status || 401 }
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

    const lowerEmail = raw.toLowerCase();
    const cleanPhone = normalizePhone(raw);

    const query =
      cleanPhone.length >= 10
        ? { $or: [{ email: lowerEmail }, { phone: cleanPhone }] }
        : { email: lowerEmail };

    const found = await User.findOne(query);
    if (!found) {
      return NextResponse.json(
        {
          ok: false,
          error: "No account found with that email or mobile number.",
        },
        { status: 401 }
      );
    }

    const match = await bcrypt.compare(password, found.passwordHash);
    if (!match) {
      return NextResponse.json(
        { ok: false, error: "Incorrect password. Please try again." },
        { status: 401 }
      );
    }

    const role = found.role === "admin" ? "admin" : "user";
    found.lastLoginAt = new Date();
    await found.save();

    const user = {
      id: found._id.toString(),
      name: found.name,
      email: found.email,
      phone: found.phone,
      role,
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
      { ok: false, error: err.message || "Sign in failed." },
      { status: 500 }
    );
  }
}
