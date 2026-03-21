import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { createSession } from "@/proxy";

// In-memory rate limiting by IP — acceptable for standalone mode
const failedAttempts = new Map<string, { count: number; lastAttempt: number }>();
const RATE_LIMIT_WINDOW_MS = 60_000; // 60 seconds
const MAX_FAILED_ATTEMPTS = 5;
const MAX_TRACKED_IPS = 10_000; // Cap map size to prevent memory DoS

function isRateLimited(ip: string): boolean {
  const record = failedAttempts.get(ip);
  if (!record) return false;
  // If window has expired, clear and allow
  if (Date.now() - record.lastAttempt > RATE_LIMIT_WINDOW_MS) {
    failedAttempts.delete(ip);
    return false;
  }
  return record.count >= MAX_FAILED_ATTEMPTS;
}

function recordFailedAttempt(ip: string): void {
  // Prune expired entries if map is getting large
  if (failedAttempts.size >= MAX_TRACKED_IPS) {
    const now = Date.now();
    for (const [key, val] of failedAttempts) {
      if (now - val.lastAttempt > RATE_LIMIT_WINDOW_MS) {
        failedAttempts.delete(key);
      }
    }
    // If still too large after pruning, drop oldest entries
    if (failedAttempts.size >= MAX_TRACKED_IPS) {
      const entries = [...failedAttempts.entries()].sort((a, b) => a[1].lastAttempt - b[1].lastAttempt);
      for (let i = 0; i < entries.length / 2; i++) {
        failedAttempts.delete(entries[i][0]);
      }
    }
  }

  const record = failedAttempts.get(ip);
  const now = Date.now();
  if (!record || now - record.lastAttempt > RATE_LIMIT_WINDOW_MS) {
    failedAttempts.set(ip, { count: 1, lastAttempt: now });
  } else {
    record.count++;
    record.lastAttempt = now;
  }
}

/** Hash with SHA-256 to produce fixed-length output for timingSafeEqual */
function sha256(input: string): Buffer {
  return crypto.createHash("sha256").update(input).digest();
}

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many failed attempts. Try again later." },
      { status: 429 }
    );
  }

  let body: { username?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { username, password } = body;
  if (typeof username !== "string" || typeof password !== "string") {
    return NextResponse.json(
      { error: "Username and password are required" },
      { status: 400 }
    );
  }

  const adminUsername = process.env.ADMIN_USERNAME;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminUsername || !adminPassword) {
    return NextResponse.json(
      { error: "Admin credentials not configured" },
      { status: 500 }
    );
  }

  // Timing-safe comparison: hash both values with SHA-256 first
  // to produce fixed-length outputs, eliminating the length leak
  const usernameMatch = crypto.timingSafeEqual(
    sha256(username),
    sha256(adminUsername)
  );
  const passwordMatch = crypto.timingSafeEqual(
    sha256(password),
    sha256(adminPassword)
  );

  if (!usernameMatch || !passwordMatch) {
    recordFailedAttempt(ip);
    return NextResponse.json(
      { error: "Invalid credentials" },
      { status: 401 }
    );
  }

  // Create HMAC-signed session cookie
  const sessionValue = createSession();

  const cookieStore = await cookies();
  cookieStore.set("admin-session", sessionValue, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });

  return NextResponse.json({ success: true });
}
