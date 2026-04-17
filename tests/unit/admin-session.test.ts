import { describe, it, expect, beforeAll, afterEach } from "vitest";

const TEST_SECRET = "a".repeat(32);

beforeAll(() => {
  process.env.DATABASE_URL = "postgres://test@localhost/test";
  process.env.ADMIN_USERNAME = "admin";
  process.env.ADMIN_PASSWORD = "admin123!";
  process.env.ADMIN_SESSION_SECRET = TEST_SECRET;
  process.env.BETTER_AUTH_SECRET = "b".repeat(32);
  process.env.BETTER_AUTH_URL = "http://localhost:3000";
  process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
});

afterEach(async () => {
  const mod = await import("@/lib/env");
  mod.__resetEnvForTests();
});

async function hmacHex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return [...new Uint8Array(sig)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

describe("admin-session", () => {
  it("round-trips a freshly created session", async () => {
    const { createAdminSession, verifyAdminSession } = await import(
      "@/lib/admin-session"
    );
    const cookie = await createAdminSession();
    expect(await verifyAdminSession(cookie)).toBe(true);
  });

  it("rejects a session with a tampered signature", async () => {
    const { createAdminSession, verifyAdminSession } = await import(
      "@/lib/admin-session"
    );
    const cookie = await createAdminSession();
    const [ts, sig] = cookie.split(".");
    const flipped = sig.replace(/.$/, (c) => (c === "0" ? "1" : "0"));
    expect(await verifyAdminSession(`${ts}.${flipped}`)).toBe(false);
  });

  it("rejects a session without a dot separator", async () => {
    const { verifyAdminSession } = await import("@/lib/admin-session");
    expect(await verifyAdminSession("not-a-session")).toBe(false);
  });

  it("rejects a session with an invalid timestamp", async () => {
    const { verifyAdminSession } = await import("@/lib/admin-session");
    expect(await verifyAdminSession("abc.deadbeef")).toBe(false);
  });

  it("rejects an expired session", async () => {
    const { verifyAdminSession } = await import("@/lib/admin-session");
    const eightDaysAgo = (Date.now() - 8 * 24 * 60 * 60 * 1000).toString();
    const sig = await hmacHex(TEST_SECRET, eightDaysAgo);
    expect(await verifyAdminSession(`${eightDaysAgo}.${sig}`)).toBe(false);
  });

  it("rejects sessions signed with a different secret", async () => {
    const { verifyAdminSession } = await import("@/lib/admin-session");
    const ts = Date.now().toString();
    const sig = await hmacHex("a-different-32-byte-secret------", ts);
    expect(await verifyAdminSession(`${ts}.${sig}`)).toBe(false);
  });
});
