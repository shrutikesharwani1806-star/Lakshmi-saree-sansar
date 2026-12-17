import { NextResponse } from "next/server";

const SESSION_COOKIE = "lss_session";

function getSecret() {
  return (
    process.env.JWT_SECRET ||
    process.env.AUTH_SECRET ||
    "lss-dhanpuri-2024-ramakant-soni-fallback-secret"
  );
}

function base64UrlToUint8Array(base64Url) {
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function base64UrlToString(base64Url) {
  const bytes = base64UrlToUint8Array(base64Url);
  return new TextDecoder().decode(bytes);
}

async function verifyEdgeSessionToken(token) {
  if (!token || typeof token !== "string") {
    return null;
  }
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [headerPart, payloadPart, signaturePart] = parts;
  if (!headerPart || !payloadPart || !signaturePart) return null;

  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(getSecret()),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const sigBytes = base64UrlToUint8Array(signaturePart);
    const signingInput = `${headerPart}.${payloadPart}`;
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes,
      new TextEncoder().encode(signingInput)
    );
    if (!valid) return null;

    const header = JSON.parse(base64UrlToString(headerPart));
    if (!header || header.alg !== "HS256") return null;

    const claims = JSON.parse(base64UrlToString(payloadPart));
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (typeof claims.exp === "number" && nowSeconds >= claims.exp) {
      return null;
    }
    return claims;
  } catch {
    return null;
  }
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const method = request.method.toUpperCase();
  const authHeader = request.headers.get("authorization") || "";
  const bearerToken = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const rawToken = bearerToken || request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifyEdgeSessionToken(rawToken);

  const isAdminApi =
    pathname.startsWith("/api/admin") ||
    pathname.startsWith("/api/store/mutate") ||
    (pathname.startsWith("/api/reviews/") && method === "DELETE");

  if (isAdminApi) {
    if (!session) {
      return NextResponse.json(
        { ok: false, error: "Authentication required. Please sign in." },
        { status: 401 }
      );
    }
    if (session.role !== "admin") {
      return NextResponse.json(
        {
          ok: false,
          error: "Access denied. Admin role required for this action.",
        },
        { status: 403 }
      );
    }
  }

  if (pathname.startsWith("/owner")) {
    if (!session) {
      const signInUrl = new URL("/sign-in", request.url);
      signInUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(signInUrl);
    }
    if (session.role !== "admin") {
      const signInUrl = new URL("/sign-in", request.url);
      signInUrl.searchParams.set("next", pathname);
      signInUrl.searchParams.set("admin", "required");
      return NextResponse.redirect(signInUrl);
    }
  }

  const requestHeaders = new Headers(request.headers);
  if (session) {
    requestHeaders.set("x-user-id", String(session.id || ""));
    requestHeaders.set("x-user-email", String(session.email || ""));
    requestHeaders.set("x-user-role", String(session.role || "user"));
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: [
    "/owner/:path*",
    "/api/admin/:path*",
    "/api/store/mutate/:path*",
    "/api/reviews/:path*",
  ],
};
