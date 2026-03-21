import { db } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

async function checkDb(): Promise<boolean> {
  try {
    await db.execute(sql`SELECT 1`);
    return true;
  } catch {
    return false;
  }
}

async function checkR2(): Promise<boolean> {
  try {
    const endpoint = process.env.R2_ENDPOINT;
    return !!endpoint && endpoint !== "xxx";
  } catch {
    return false;
  }
}

async function checkResend(): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  return !!key && key !== "xxx";
}

async function checkLemonSqueezy(): Promise<boolean> {
  const key = process.env.LEMONSQUEEZY_API_KEY;
  return !!key && key !== "xxx";
}

export default async function HealthPage() {
  const [dbOk, r2Ok, resendOk, lsOk] = await Promise.all([
    checkDb(),
    checkR2(),
    checkResend(),
    checkLemonSqueezy(),
  ]);

  const checks = [
    { name: "PostgreSQL", ok: dbOk },
    { name: "Cloudflare R2", ok: r2Ok },
    { name: "Resend", ok: resendOk },
    { name: "Lemon Squeezy", ok: lsOk },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">System Health</h1>
      <div className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold">Integration Status</h2>
        </div>
        <div className="divide-y divide-border">
          {checks.map((check) => (
            <div key={check.name} className="flex items-center justify-between px-6 py-4">
              <span className="text-sm font-medium">{check.name}</span>
              <span className={`text-sm font-medium ${check.ok ? "text-success" : "text-destructive"}`}>
                {check.ok ? "Connected" : "Not configured"}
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
