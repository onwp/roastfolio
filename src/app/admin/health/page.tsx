import { db } from "@/db";
import { sql } from "drizzle-orm";
import { env } from "@/lib/env";
import {
  HeadBucketCommand,
  S3Client,
} from "@aws-sdk/client-s3";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type CheckStatus = "ok" | "not-configured" | "failed";

interface Check {
  name: string;
  status: CheckStatus;
  detail?: string;
}

async function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  label: string
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms)
    ),
  ]);
}

async function checkDb(): Promise<Check> {
  try {
    await withTimeout(db.execute(sql`SELECT 1`), 3000, "PostgreSQL");
    return { name: "PostgreSQL", status: "ok" };
  } catch (err) {
    return {
      name: "PostgreSQL",
      status: "failed",
      detail: err instanceof Error ? err.message : "query failed",
    };
  }
}

async function checkR2(): Promise<Check> {
  const {
    R2_ENDPOINT,
    R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY,
    R2_BUCKET_NAME,
  } = env();
  if (!R2_ENDPOINT || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME) {
    return { name: "Cloudflare R2", status: "not-configured" };
  }
  try {
    const s3 = new S3Client({
      region: "auto",
      endpoint: R2_ENDPOINT,
      credentials: {
        accessKeyId: R2_ACCESS_KEY_ID,
        secretAccessKey: R2_SECRET_ACCESS_KEY,
      },
    });
    await withTimeout(
      s3.send(new HeadBucketCommand({ Bucket: R2_BUCKET_NAME })),
      3000,
      "R2"
    );
    return { name: "Cloudflare R2", status: "ok" };
  } catch (err) {
    return {
      name: "Cloudflare R2",
      status: "failed",
      detail: err instanceof Error ? err.message : "HEAD failed",
    };
  }
}

async function checkPostmark(): Promise<Check> {
  const { POSTMARK_API_KEY } = env();
  if (!POSTMARK_API_KEY) {
    return { name: "Postmark", status: "not-configured" };
  }
  try {
    const res = await withTimeout(
      fetch("https://api.postmarkapp.com/server", {
        headers: {
          Accept: "application/json",
          "X-Postmark-Server-Token": POSTMARK_API_KEY,
        },
      }),
      3000,
      "Postmark"
    );
    if (!res.ok) {
      return {
        name: "Postmark",
        status: "failed",
        detail: `HTTP ${res.status}`,
      };
    }
    return { name: "Postmark", status: "ok" };
  } catch (err) {
    return {
      name: "Postmark",
      status: "failed",
      detail: err instanceof Error ? err.message : "request failed",
    };
  }
}

async function checkLemonSqueezy(): Promise<Check> {
  const { LEMONSQUEEZY_API_KEY } = env();
  if (!LEMONSQUEEZY_API_KEY) {
    return { name: "Lemon Squeezy", status: "not-configured" };
  }
  try {
    const res = await withTimeout(
      fetch("https://api.lemonsqueezy.com/v1/users/me", {
        headers: {
          Accept: "application/vnd.api+json",
          Authorization: `Bearer ${LEMONSQUEEZY_API_KEY}`,
        },
      }),
      3000,
      "Lemon Squeezy"
    );
    if (!res.ok) {
      return {
        name: "Lemon Squeezy",
        status: "failed",
        detail: `HTTP ${res.status}`,
      };
    }
    return { name: "Lemon Squeezy", status: "ok" };
  } catch (err) {
    return {
      name: "Lemon Squeezy",
      status: "failed",
      detail: err instanceof Error ? err.message : "request failed",
    };
  }
}

const STATUS_LABEL: Record<CheckStatus, string> = {
  ok: "Connected",
  "not-configured": "Not configured",
  failed: "Failed",
};

const STATUS_CLASS: Record<CheckStatus, string> = {
  ok: "text-success",
  "not-configured": "text-muted-foreground",
  failed: "text-destructive",
};

export default async function HealthPage() {
  const checks = await Promise.all([
    checkDb(),
    checkR2(),
    checkPostmark(),
    checkLemonSqueezy(),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">System Health</h1>
      <div className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold">Integration Status</h2>
        </div>
        <div className="divide-y divide-border">
          {checks.map((check) => (
            <div
              key={check.name}
              className="flex items-center justify-between px-6 py-4"
            >
              <div>
                <div className="text-sm font-medium">{check.name}</div>
                {check.detail && (
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {check.detail}
                  </div>
                )}
              </div>
              <span
                className={`text-sm font-medium ${STATUS_CLASS[check.status]}`}
              >
                {STATUS_LABEL[check.status]}
              </span>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        Last checked: {new Date().toISOString()}
      </p>
    </div>
  );
}
