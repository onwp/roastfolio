import { env } from "@/lib/env";

export const ADMIN_COOKIE_NAME = "admin-session";
export const ADMIN_SESSION_MAX_AGE_SEC = 7 * 24 * 60 * 60;
const ADMIN_SESSION_MAX_AGE_MS = ADMIN_SESSION_MAX_AGE_SEC * 1000;

// Uses Web Crypto (globalThis.crypto.subtle) so this module works unchanged
// in both the Node.js runtime (API routes, server components) and the Edge
// runtime (middleware / proxy.ts). Do not import node:crypto here.

const encoder = new TextEncoder();
let keyCache: { secret: string; key: CryptoKey } | null = null;

async function getHmacKey(): Promise<CryptoKey> {
  const secret = env().ADMIN_SESSION_SECRET;
  if (keyCache && keyCache.secret === secret) return keyCache.key;
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
  keyCache = { secret, key };
  return key;
}

function toHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let hex = "";
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

function fromHex(hex: string): ArrayBuffer | null {
  if (hex.length === 0 || hex.length % 2 !== 0) return null;
  const buffer = new ArrayBuffer(hex.length / 2);
  const view = new Uint8Array(buffer);
  for (let i = 0; i < view.length; i++) {
    const byte = parseInt(hex.substr(i * 2, 2), 16);
    if (Number.isNaN(byte)) return null;
    view[i] = byte;
  }
  return buffer;
}

/**
 * Create an HMAC-signed admin session cookie value. Format is
 * `timestamp.signature` where signature = HMAC-SHA256(timestamp, secret).
 */
export async function createAdminSession(): Promise<string> {
  const timestamp = Date.now().toString();
  const key = await getHmacKey();
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(timestamp));
  return `${timestamp}.${toHex(sig)}`;
}

/**
 * Verify an HMAC-signed admin session cookie. Returns true only if the
 * signature is valid and the timestamp is within the expiry window.
 * Uses Web Crypto's `verify` which is constant-time.
 */
export async function verifyAdminSession(
  cookieValue: string
): Promise<boolean> {
  const dotIndex = cookieValue.indexOf(".");
  if (dotIndex === -1) return false;

  const timestamp = cookieValue.slice(0, dotIndex);
  const signatureHex = cookieValue.slice(dotIndex + 1);

  const createdAt = Number(timestamp);
  if (!Number.isFinite(createdAt) || createdAt <= 0) return false;
  if (Date.now() - createdAt > ADMIN_SESSION_MAX_AGE_MS) return false;

  const signatureBuffer = fromHex(signatureHex);
  if (!signatureBuffer) return false;

  const key = await getHmacKey();
  return crypto.subtle.verify(
    "HMAC",
    key,
    signatureBuffer,
    encoder.encode(timestamp)
  );
}
