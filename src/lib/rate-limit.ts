/**
 * Simple in-memory sliding-window rate limiter.
 *
 * Designed for single-node standalone deployments (Coolify/Hetzner). If this
 * service ever runs on multiple replicas this has to move to Redis — but
 * until then a local map is plenty and has no moving parts.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

export interface RateLimiter {
  /** Returns true if the caller is currently over the limit. */
  check(key: string): boolean;
  /** Records one successful/failed hit against the bucket. */
  record(key: string): void;
}

export function createRateLimiter({
  windowMs,
  max,
  maxTrackedKeys = 10_000,
}: {
  windowMs: number;
  max: number;
  maxTrackedKeys?: number;
}): RateLimiter {
  const buckets = new Map<string, Bucket>();

  function gc(now: number) {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
    if (buckets.size > maxTrackedKeys) {
      // Drop the oldest half to bound memory.
      const entries = [...buckets.entries()].sort(
        (a, b) => a[1].resetAt - b[1].resetAt
      );
      const toDrop = Math.ceil(entries.length / 2);
      for (let i = 0; i < toDrop; i++) buckets.delete(entries[i][0]);
    }
  }

  return {
    check(key) {
      const now = Date.now();
      const bucket = buckets.get(key);
      if (!bucket) return false;
      if (bucket.resetAt <= now) {
        buckets.delete(key);
        return false;
      }
      return bucket.count >= max;
    },
    record(key) {
      const now = Date.now();
      gc(now);
      const bucket = buckets.get(key);
      if (!bucket || bucket.resetAt <= now) {
        buckets.set(key, { count: 1, resetAt: now + windowMs });
        return;
      }
      bucket.count++;
    },
  };
}

/**
 * Pull the best-effort client IP from proxy headers. Returns "unknown" when
 * we can't identify a remote — callers should still rate-limit by "unknown"
 * so missing headers aren't a bypass.
 */
export function getClientIp(headers: Headers): string {
  const xff = headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}
