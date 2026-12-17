import { cookies, headers } from "next/headers";
import { generateJwt, MAX_AGE_SECONDS, verifyJwt } from "@/lib/jwt";

export const SESSION_COOKIE = "lss_session";
export { generateJwt, MAX_AGE_SECONDS, verifyJwt };

function isHttpsRequest(request) {
  if (!request) return false;
  try {
    const forwardedProto = request.headers?.get?.("x-forwarded-proto") || "";
    if (forwardedProto) {
      return forwardedProto.split(",")[0].trim().toLowerCase() === "https";
    }
    if (request.nextUrl?.protocol) {
      return request.nextUrl.protocol === "https:";
    }
    if (request.url) {
      return new URL(request.url).protocol === "https:";
    }
  } catch {
    return false;
  }
  return false;
}

export function signSessionToken(payload) {
  return generateJwt(payload, MAX_AGE_SECONDS);
}

export function verifySessionToken(token) {
  return verifyJwt(token);
}

export async function getSessionUser(request) {
  try {
    if (request) {
      const authHeader = request.headers.get("authorization") || "";
      if (authHeader.startsWith("Bearer ")) {
        const verified = verifyJwt(authHeader.slice(7).trim());
        if (verified) return verified;
      }
      const reqCookie = request.cookies?.get?.(SESSION_COOKIE)?.value;
      if (reqCookie) {
        return verifyJwt(reqCookie);
      }
    }

    const headerStore = await headers();
    const authHeader = headerStore.get("authorization") || "";
    if (authHeader.startsWith("Bearer ")) {
      const verified = verifyJwt(authHeader.slice(7).trim());
      if (verified) return verified;
    }

    const cookieStore = await cookies();
    const raw = cookieStore.get(SESSION_COOKIE)?.value;
    return verifyJwt(raw);
  } catch {
    return null;
  }
}

export function attachSessionCookie(response, payload, existingToken, request) {
  const token = existingToken || generateJwt(payload, MAX_AGE_SECONDS);
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
    secure: isHttpsRequest(request),
  });
  return token;
}

export function clearSessionCookie(response, request) {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure: isHttpsRequest(request),
  });
}
