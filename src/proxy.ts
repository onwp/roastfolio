import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function getSecret(): string {
  const secret = process.env.ADMIN_PASSWORD || process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("No secret configured for session signing");
  return secret;
}

/**
 * Create an HMAC-signed session cookie value.
 * Format: `timestamp.signature` where signature = HMAC-SHA256(timestamp, secret)
 */
export function createSession(): string {
  const timestamp = Date.now().toString();
  const signature = crypto
    .createHmac("sha256", getSecret())
    .update(timestamp)
    .digest("hex");
  return `${timestamp}.${signature}`;
}

/**
 * Verify an HMAC-signed session cookie value.
 * Returns true if the signature is valid and the session hasn't expired.
 */
export function verifySession(cookieValue: string): boolean {
  const dotIndex = cookieValue.indexOf(".");
  if (dotIndex === -1) return false;

  const timestamp = cookieValue.slice(0, dotIndex);
  const signature = cookieValue.slice(dotIndex + 1);

  // Verify timestamp is a valid number
  const createdAt = Number(timestamp);
  if (Number.isNaN(createdAt)) return false;

  // Check expiry
  if (Date.now() - createdAt > SESSION_MAX_AGE_MS) return false;

  // Recompute expected signature and compare in constant time
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(timestamp)
    .digest("hex");

  if (expected.length !== signature.length) return false;

  return crypto.timingSafeEqual(
    Buffer.from(expected),
    Buffer.from(signature)
  );
}

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect admin routes
  if (pathname.startsWith("/admin")) {
    const sessionCookie = request.cookies.get("admin-session");

    if (!sessionCookie?.value || !verifySession(sessionCookie.value)) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
