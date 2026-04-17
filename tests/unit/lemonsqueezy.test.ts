import { describe, it, expect, beforeAll, afterEach } from "vitest";
import crypto from "crypto";

const WEBHOOK_SECRET = "test-webhook-secret";

beforeAll(() => {
  process.env.DATABASE_URL = "postgres://t@localhost/t";
  process.env.ADMIN_USERNAME = "admin";
  process.env.ADMIN_PASSWORD = "adminadmin";
  process.env.ADMIN_SESSION_SECRET = "a".repeat(32);
  process.env.BETTER_AUTH_SECRET = "b".repeat(32);
  process.env.BETTER_AUTH_URL = "http://localhost:3000";
  process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
  process.env.LEMONSQUEEZY_WEBHOOK_SECRET = WEBHOOK_SECRET;
});

afterEach(async () => {
  const mod = await import("@/lib/env");
  mod.__resetEnvForTests();
});

function sign(body: string): string {
  return crypto.createHmac("sha256", WEBHOOK_SECRET).update(body).digest("hex");
}

describe("verifyWebhookSignature", () => {
  it("accepts a correctly-signed payload", async () => {
    const { verifyWebhookSignature } = await import("@/lib/lemonsqueezy");
    const body = '{"meta":{"event_name":"subscription_created"}}';
    expect(verifyWebhookSignature(body, sign(body))).toBe(true);
  });

  it("rejects a tampered payload", async () => {
    const { verifyWebhookSignature } = await import("@/lib/lemonsqueezy");
    const body = '{"meta":{"event_name":"subscription_created"}}';
    const tampered = body + "x";
    expect(verifyWebhookSignature(tampered, sign(body))).toBe(false);
  });

  it("rejects a bad signature of different length", async () => {
    const { verifyWebhookSignature } = await import("@/lib/lemonsqueezy");
    expect(verifyWebhookSignature("{}", "short")).toBe(false);
  });

  it("rejects when signature is missing", async () => {
    const { verifyWebhookSignature } = await import("@/lib/lemonsqueezy");
    expect(verifyWebhookSignature("{}", "")).toBe(false);
  });
});
