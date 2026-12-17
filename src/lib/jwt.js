import crypto from "node:crypto";

export const MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days
const JWT_ISSUER = "lakshmi-saree-sansar";

function getSecret() {
  return (
    process.env.JWT_SECRET ||
    process.env.AUTH_SECRET ||
    "lss-dhanpuri-2024-ramakant-soni-fallback-secret"
  );
}

function encodeBase64Url(obj) {
  return Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
}

function decodeBase64Url(segment) {
  return JSON.parse(Buffer.from(segment, "base64url").toString("utf8"));
}

/**
 * Generates a standard RFC 7519 HS256 JWT (`header.payload.signature`).
 */
export function generateJwt(payload, expiresInSeconds = MAX_AGE_SECONDS) {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const header = { alg: "HS256", typ: "JWT" };
  const claims = {
    ...payload,
    sub: String(payload?.id || payload?.sub || ""),
    iss: JWT_ISSUER,
    iat: nowSeconds,
    exp: nowSeconds + expiresInSeconds,
  };

  const headerPart = encodeBase64Url(header);
  const payloadPart = encodeBase64Url(claims);
  const signingInput = `${headerPart}.${payloadPart}`;
  const signaturePart = crypto
    .createHmac("sha256", getSecret())
    .update(signingInput)
    .digest("base64url");

  return `${signingInput}.${signaturePart}`;
}

/**
 * Verifies an HS256 JWT signature, algorithm header, and expiration (`exp`).
 */
export function verifyJwt(token) {
  if (!token || typeof token !== "string") {
    return null;
  }
  const parts = token.split(".");
  if (parts.length !== 3) {
    return null;
  }
  const [headerPart, payloadPart, signaturePart] = parts;
  if (!headerPart || !payloadPart || !signaturePart) {
    return null;
  }

  const signingInput = `${headerPart}.${payloadPart}`;
  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(signingInput)
    .digest("base64url");

  const a = Buffer.from(signaturePart);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const header = decodeBase64Url(headerPart);
    if (!header || header.alg !== "HS256") {
      return null;
    }

    const claims = decodeBase64Url(payloadPart);
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (typeof claims.exp === "number" && nowSeconds >= claims.exp) {
      return null;
    }
    return claims;
  } catch {
    return null;
  }
}
