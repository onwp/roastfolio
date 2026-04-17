import { describe, it, expect, beforeEach, afterEach } from "vitest";

const ORIGINAL_ENV = { ...process.env };

beforeEach(async () => {
  for (const key of Object.keys(process.env)) delete process.env[key];
  Object.assign(process.env, ORIGINAL_ENV);
  const mod = await import("@/lib/env");
  mod.__resetEnvForTests();
});

afterEach(async () => {
  const mod = await import("@/lib/env");
  mod.__resetEnvForTests();
});

function setValidEnv() {
  process.env.DATABASE_URL = "postgres://t@localhost/t";
  process.env.ADMIN_USERNAME = "admin";
  process.env.ADMIN_PASSWORD = "adminadmin";
  process.env.ADMIN_SESSION_SECRET = "a".repeat(32);
  process.env.BETTER_AUTH_SECRET = "b".repeat(32);
  process.env.BETTER_AUTH_URL = "http://localhost:3000";
  process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
}

describe("env()", () => {
  it("parses a fully configured env", async () => {
    setValidEnv();
    const { env } = await import("@/lib/env");
    expect(env().DATABASE_URL).toBe("postgres://t@localhost/t");
  });

  it("throws when required variables are missing", async () => {
    // DATABASE_URL intentionally absent
    process.env.ADMIN_USERNAME = "admin";
    process.env.ADMIN_PASSWORD = "adminadmin";
    process.env.ADMIN_SESSION_SECRET = "a".repeat(32);
    process.env.BETTER_AUTH_SECRET = "b".repeat(32);
    process.env.BETTER_AUTH_URL = "http://localhost:3000";
    process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
    delete process.env.DATABASE_URL;

    const { env } = await import("@/lib/env");
    expect(() => env()).toThrow(/DATABASE_URL/);
  });

  it("rejects short ADMIN_SESSION_SECRET", async () => {
    setValidEnv();
    process.env.ADMIN_SESSION_SECRET = "too-short";
    const { env } = await import("@/lib/env");
    expect(() => env()).toThrow(/ADMIN_SESSION_SECRET/);
  });

  it("rejects URLs with trailing slashes", async () => {
    setValidEnv();
    process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000/";
    const { env } = await import("@/lib/env");
    expect(() => env()).toThrow(/NEXT_PUBLIC_APP_URL/);
  });

  it("allows missing R2 and Postmark (they're optional)", async () => {
    setValidEnv();
    const { env } = await import("@/lib/env");
    expect(env().R2_ENDPOINT).toBeUndefined();
    expect(env().POSTMARK_API_KEY).toBeUndefined();
  });
});
