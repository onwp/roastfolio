/**
 * Roast Generation Worker
 * Usage: npx tsx scripts/generate-roast.ts <queue-id>
 */
import { execFileSync } from "child_process";
import { readFileSync, mkdirSync, rmSync, existsSync } from "fs";
import { join } from "path";
import { db } from "../src/db";
import { posts, sections, screenshots, queue } from "../src/db/schema";
import { eq, asc, desc } from "drizzle-orm";
import { RoastOutputSchema } from "../src/types/generation";
import { slugify } from "../src/lib/utils";
import { uploadToR2, deleteFromR2 } from "../src/lib/r2";

const TEMP_DIR = join(process.cwd(), ".tmp-screenshots");

// Block internal/private IPs to prevent SSRF
function isAllowedUrl(siteUrl: string): boolean {
  const blocked = /^(localhost|127\.|10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.|169\.254\.|0\.|::1|\[::1\])/i;
  return !blocked.test(siteUrl) && siteUrl.includes(".");
}

async function getQueueItem(queueId?: string) {
  if (queueId) {
    const items = await db.select().from(queue).where(eq(queue.id, queueId)).limit(1);
    return items[0] ?? null;
  }
  const items = await db.select().from(queue).where(eq(queue.status, "pending"))
    .orderBy(desc(queue.priority), asc(queue.createdAt)).limit(1);
  return items[0] ?? null;
}

async function updateStatus(id: string, status: string, errorMessage?: string) {
  await db.update(queue).set({ status, errorMessage: errorMessage ?? null, updatedAt: new Date() })
    .where(eq(queue.id, id));
}

async function captureScreenshots(siteUrl: string, runId: string) {
  const dir = join(TEMP_DIR, runId);
  mkdirSync(dir, { recursive: true });
  const results: Array<{ path: string; viewport: string; section: string | null }> = [];

  try {
    const desktopPath = join(dir, "fullpage_desktop.png");
    execFileSync("npx", ["playwright", "screenshot", "--viewport-size=1440,900", "--full-page",
      `https://${siteUrl}`, desktopPath], { timeout: 30000, stdio: "pipe" });
    results.push({ path: desktopPath, viewport: "desktop", section: null });
  } catch (e) { console.warn("Desktop screenshot failed:", e); }

  try {
    const mobilePath = join(dir, "fullpage_mobile.png");
    execFileSync("npx", ["playwright", "screenshot", "--viewport-size=375,812", "--full-page",
      `https://${siteUrl}`, mobilePath], { timeout: 30000, stdio: "pipe" });
    results.push({ path: mobilePath, viewport: "mobile", section: null });
  } catch (e) { console.warn("Mobile screenshot failed:", e); }

  return results;
}

async function generateRoastContent(siteUrl: string): Promise<string> {
  const prompt = `Analyze the website at https://${siteUrl} and generate a brutally honest design roast. Return ONLY valid JSON with: siteName, score (0-100), severity (barely-singed|mild-burn|medium-roast|heavy-roast|absolute-inferno), siteType (saas|ecommerce|portfolio|agency|blog|landing-page), overallSummary, sections [{name,score,content}], pros [], cons [], suggestions [], colorPalette [], typographyInfo {primaryFont,secondaryFont,notes}. TONE: Gordon Ramsay meets design expert. Savage but specific. Return ONLY JSON.`;

  const result = execFileSync("claude", ["--print", prompt], {
    timeout: 300000, maxBuffer: 1024 * 1024, encoding: "utf-8"
  });
  return result.trim();
}

function parseJsonFromAiOutput(rawOutput: string): unknown {
  // Try raw output first
  try { return JSON.parse(rawOutput); } catch {}
  // Try extracting from code block
  const jsonMatch = rawOutput.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    try { return JSON.parse(jsonMatch[1].trim()); } catch {}
  }
  // Try finding first { to last }
  const start = rawOutput.indexOf("{");
  const end = rawOutput.lastIndexOf("}");
  if (start !== -1 && end > start) {
    try { return JSON.parse(rawOutput.slice(start, end + 1)); } catch {}
  }
  throw new Error("Could not extract valid JSON from AI output");
}

async function ensureUniqueSlug(baseSlug: string): Promise<string> {
  let slug = baseSlug;
  const maxAttempts = 100;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const existing = await db.select({ id: posts.id }).from(posts).where(eq(posts.slug, slug)).limit(1);
    if (existing.length === 0) return slug;
    slug = `${baseSlug}-${attempt + 1}`;
  }
  // Fallback with timestamp to guarantee uniqueness
  return `${baseSlug}-${Date.now().toString(36)}`;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function main() {
  const queueId = process.argv[2];
  if (queueId && !UUID_RE.test(queueId)) {
    console.error(`Invalid queue ID: ${queueId}`);
    process.exit(1);
  }
  console.log("RoastFolio Generation Worker\n================================");

  const item = await getQueueItem(queueId);
  if (!item) { console.log("No pending items."); process.exit(0); }

  if (!isAllowedUrl(item.siteUrl)) {
    console.error(`Blocked: ${item.siteUrl} — internal/private address`);
    await updateStatus(item.id, "failed", "Blocked: internal or private address");
    process.exit(1);
  }

  console.log(`Processing: ${item.siteUrl}`);
  const runId = crypto.randomUUID();
  const runDir = join(TEMP_DIR, runId);

  const uploadedR2Keys: string[] = [];
  try {
    await updateStatus(item.id, "screenshotting");
    console.log("Capturing screenshots...");
    const postId = crypto.randomUUID();
    const screenshotPaths = await captureScreenshots(item.siteUrl, runId);
    console.log(`   Captured ${screenshotPaths.length} screenshots`);

    console.log("Uploading to R2...");
    const uploaded: Array<{ r2Url: string; r2Key: string; viewport: string; width: number; height: number }> = [];
    for (const ss of screenshotPaths) {
      if (existsSync(ss.path)) {
        const buf = readFileSync(ss.path);
        const key = `screenshots/${postId}/${ss.section ?? "fullpage"}_${ss.viewport}.png`;
        try {
          const url = await uploadToR2(key, buf, "image/png");
          uploadedR2Keys.push(key);
          uploaded.push({ r2Url: url, r2Key: key, viewport: ss.viewport,
            width: ss.viewport === "desktop" ? 1440 : 375, height: ss.viewport === "desktop" ? 900 : 812 });
        } catch (e) { console.warn(`R2 upload failed for ${key}`); }
      }
    }

    await updateStatus(item.id, "analyzing");
    console.log("Generating roast via Claude CLI...");
    const rawOutput = await generateRoastContent(item.siteUrl);

    await updateStatus(item.id, "generating");
    console.log("Validating output...");
    const parsed = parseJsonFromAiOutput(rawOutput);
    const validated = RoastOutputSchema.parse(parsed);

    console.log("Saving to database...");
    const baseSlug = slugify(`${validated.siteName}-design-roast`);
    const slug = await ensureUniqueSlug(baseSlug);

    await db.insert(posts).values({
      id: postId, slug, siteName: validated.siteName, siteUrl: item.siteUrl,
      score: validated.score, severity: validated.severity, siteType: validated.siteType,
      overallSummary: validated.overallSummary, pros: validated.pros, cons: validated.cons,
      suggestions: validated.suggestions, colorPalette: validated.colorPalette ?? null,
      typographyInfo: validated.typographyInfo ?? null, status: "draft",
      generationMeta: { model: "claude-cli", generatedAt: new Date().toISOString() },
    });

    for (let i = 0; i < validated.sections.length; i++) {
      await db.insert(sections).values({ postId, name: validated.sections[i].name,
        displayOrder: i, score: validated.sections[i].score, content: validated.sections[i].content });
    }

    for (let i = 0; i < uploaded.length; i++) {
      await db.insert(screenshots).values({ postId, viewport: uploaded[i].viewport,
        r2Url: uploaded[i].r2Url, r2Key: uploaded[i].r2Key, width: uploaded[i].width,
        height: uploaded[i].height, altText: `${validated.siteName} ${uploaded[i].viewport}`, displayOrder: i });
    }

    await db.update(queue).set({ status: "complete", postId, updatedAt: new Date() })
      .where(eq(queue.id, item.id));

    console.log(`\nDone! ${validated.siteName} — ${validated.score}/100 (${validated.severity})`);
    console.log(`   Slug: /roast/${slug} | Status: draft`);
  } catch (error) {
    console.error("Generation failed:", error);
    await updateStatus(item.id, "failed", String(error));
    // Clean up orphaned R2 files on failure
    if (uploadedR2Keys.length > 0) {
      console.log("Cleaning up orphaned R2 files...");
      await Promise.allSettled(uploadedR2Keys.map(key => deleteFromR2(key)));
    }
  } finally {
    // Only clean up this run's directory, not the entire temp dir
    if (existsSync(runDir)) rmSync(runDir, { recursive: true, force: true });
  }
  process.exit(0);
}

main();
