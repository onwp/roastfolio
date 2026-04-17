import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_MAX_AGE_SEC,
  createAdminSession,
} from "@/lib/admin-session";
import { env } from "@/lib/env";
import { createRateLimiter, getClientIp } from "@/lib/rate-limit";

const loginLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 5,
});

function sha256(input: string): Buffer {
  return crypto.createHash("sha256").update(input).digest();
}

const credentialsSchema = z.object({
  username: z.string().min(1).max(256),
  password: z.string().min(1).max(1024),
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);

  if (loginLimiter.check(ip)) {
    return NextResponse.json(
      { error: "Too many failed attempts. Try again later." },
      { status: 429 }
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = credentialsSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Username and password are required" },
      { status: 400 }
    );
  }

  const { username, password } = parsed.data;
  const { ADMIN_USERNAME, ADMIN_PASSWORD, NODE_ENV } = env();

  const usernameMatch = crypto.timingSafeEqual(
    sha256(username),
    sha256(ADMIN_USERNAME)
  );
  const passwordMatch = crypto.timingSafeEqual(
    sha256(password),
    sha256(ADMIN_PASSWORD)
  );

  if (!usernameMatch || !passwordMatch) {
    loginLimiter.record(ip);
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, await createAdminSession(), {
    httpOnly: true,
    secure: NODE_ENV === "production",
    sameSite: "lax",
    maxAge: ADMIN_SESSION_MAX_AGE_SEC,
    path: "/",
  });

  return NextResponse.json({ success: true });
}
