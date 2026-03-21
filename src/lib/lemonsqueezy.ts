import crypto from "crypto";

export function verifyWebhookSignature(
  payload: string,
  signature: string
): boolean {
  const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET;
  if (!secret) return false;

  const hmac = crypto.createHmac("sha256", secret);
  const digest = hmac.update(payload).digest("hex");

  const sigBuf = Buffer.from(signature);
  const digestBuf = Buffer.from(digest);

  // timingSafeEqual throws if lengths differ
  if (sigBuf.length !== digestBuf.length) return false;

  return crypto.timingSafeEqual(sigBuf, digestBuf);
}
