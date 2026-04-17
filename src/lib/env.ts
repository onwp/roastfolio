import { z } from "zod";

const bool = z
  .union([z.boolean(), z.string()])
  .transform((v) => (typeof v === "boolean" ? v : /^(1|true|yes|on)$/i.test(v)))
  .default(false);

const url = z
  .string()
  .url()
  .refine((v) => !v.endsWith("/"), "URL must not have a trailing slash");

const schema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

  ADMIN_USERNAME: z.string().min(1, "ADMIN_USERNAME is required"),
  ADMIN_PASSWORD: z.string().min(8, "ADMIN_PASSWORD must be at least 8 chars"),
  ADMIN_SESSION_SECRET: z
    .string()
    .min(32, "ADMIN_SESSION_SECRET must be at least 32 chars"),

  BETTER_AUTH_SECRET: z
    .string()
    .min(32, "BETTER_AUTH_SECRET must be at least 32 chars"),
  BETTER_AUTH_URL: url,

  NEXT_PUBLIC_APP_URL: url,

  R2_ENDPOINT: z.string().url().optional(),
  R2_ACCESS_KEY_ID: z.string().optional(),
  R2_SECRET_ACCESS_KEY: z.string().optional(),
  R2_BUCKET_NAME: z.string().optional(),
  R2_PUBLIC_URL: z.string().url().optional(),

  POSTMARK_API_KEY: z.string().optional(),
  POSTMARK_FROM_EMAIL: z.string().email().optional(),

  LEMONSQUEEZY_API_KEY: z.string().optional(),
  LEMONSQUEEZY_WEBHOOK_SECRET: z.string().optional(),
  LEMONSQUEEZY_STORE_ID: z.string().optional(),
  LEMONSQUEEZY_CHECKOUT_URL: z.string().url().optional(),

  DEMO_MODE: bool,
});

export type Env = z.infer<typeof schema>;

type EnvIssue = { path: string; message: string };

function formatIssues(issues: z.ZodIssue[]): EnvIssue[] {
  return issues.map((i) => ({ path: i.path.join("."), message: i.message }));
}

let cached: Env | null = null;

/**
 * Validate and return the environment. Throws on the first access if required
 * variables are missing or malformed. Skips the strict gate during Next.js
 * build phase so `next build` doesn't require production secrets.
 */
export function env(): Env {
  if (cached) return cached;

  const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";
  const result = schema.safeParse(process.env);

  if (!result.success) {
    if (isBuildPhase) {
      cached = schema.parse({
        ...process.env,
        DATABASE_URL: process.env.DATABASE_URL ?? "postgres://build@localhost/build",
        ADMIN_USERNAME: process.env.ADMIN_USERNAME ?? "build",
        ADMIN_PASSWORD: process.env.ADMIN_PASSWORD ?? "buildbuildbuild",
        ADMIN_SESSION_SECRET:
          process.env.ADMIN_SESSION_SECRET ??
          "build-build-build-build-build-build-build",
        BETTER_AUTH_SECRET:
          process.env.BETTER_AUTH_SECRET ??
          "build-build-build-build-build-build-build",
        BETTER_AUTH_URL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
        NEXT_PUBLIC_APP_URL:
          process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
      });
      return cached;
    }
    const issues = formatIssues(result.error.issues)
      .map((i) => `  - ${i.path}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid environment variables:\n${issues}`);
  }

  cached = result.data;
  return cached;
}

/**
 * Test-only: clear the memoized env so the next env() call re-reads process.env.
 */
export function __resetEnvForTests(): void {
  cached = null;
}
