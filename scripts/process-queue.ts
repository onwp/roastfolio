/**
 * Queue Processor - processes pending items sequentially
 * Usage: npx tsx scripts/process-queue.ts [--delay=5000] [--max=10]
 */
import { execFileSync } from "child_process";
import { db } from "../src/db";
import { queue } from "../src/db/schema";
import { eq, asc, desc, sql } from "drizzle-orm";

async function getPendingCount() {
  const r = await db.select({ count: sql<number>`count(*)::int` }).from(queue).where(eq(queue.status, "pending"));
  return r[0]?.count ?? 0;
}

async function getNextPending() {
  const items = await db.select().from(queue).where(eq(queue.status, "pending"))
    .orderBy(desc(queue.priority), asc(queue.createdAt)).limit(1);
  return items[0] ?? null;
}

function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)); }

async function main() {
  const args = process.argv.slice(2);
  const delay = parseInt(args.find(a => a.startsWith("--delay="))?.split("=")[1] ?? "5000");
  const max = parseInt(args.find(a => a.startsWith("--max="))?.split("=")[1] ?? "0");

  console.log(`🔥 Queue Processor | delay: ${delay}ms | max: ${max || "unlimited"}\n`);
  let processed = 0;

  while (true) {
    const count = await getPendingCount();
    if (count === 0) { console.log("✅ Queue empty."); break; }

    const item = await getNextPending();
    if (!item) break;

    console.log(`\n[${processed + 1}] Processing: ${item.siteUrl}`);
    try {
      execFileSync("npx", ["tsx", "scripts/generate-roast.ts", item.id], { stdio: "inherit", timeout: 600000 });
      processed++;
    } catch (e) { console.error(`Failed: ${item.siteUrl}`, e instanceof Error ? e.message : e); }

    if (max > 0 && processed >= max) { console.log(`Reached max ${max}.`); break; }
    if (count > 1) { console.log(`Waiting ${delay}ms...`); await sleep(delay); }
  }

  console.log(`\n🎉 Processed ${processed} items.`);
  process.exit(0);
}
main();
