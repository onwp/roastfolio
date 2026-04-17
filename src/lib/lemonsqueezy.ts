import crypto from "crypto";
import { env } from "@/lib/env";

/**
 * Verify a Lemon Squeezy webhook signature. Returns false if the secret isn't
 * configured or the signature doesn't match, so the route handler can return
 * 401 without branching on exceptions.
 */
export function verifyWebhookSignature(
  payload: string,
  signature: string
): boolean {
  const secret = env().LEMONSQUEEZY_WEBHOOK_SECRET;
  if (!secret) return false;

  const digest = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  const sigBuf = Buffer.from(signature);
  const digestBuf = Buffer.from(digest);
  if (sigBuf.length !== digestBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, digestBuf);
}
