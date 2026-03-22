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

function checkR2(): boolean {
  const endpoint = process.env.R2_ENDPOINT;
  return !!endpoint && endpoint !== "xxx";
}

function checkPostmark(): boolean {
  const key = process.env.POSTMARK_API_KEY;
  return !!key && key !== "xxx";
}

function checkLemonSqueezy(): boolean {
  const key = process.env.LEMONSQUEEZY_API_KEY;
  return !!key && key !== "xxx";
}

export default async function HealthPage() {
  const dbOk = await checkDb();
  const r2Ok = checkR2();
  const postmarkOk = checkPostmark();
  const lsOk = checkLemonSqueezy();

  const checks = [
    { name: "PostgreSQL", ok: dbOk },
    { name: "Cloudflare R2", ok: r2Ok },
    { name: "Postmark", ok: postmarkOk },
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
