import { cookies } from "next/headers";
import {
  ADMIN_COOKIE_NAME,
  verifyAdminSession,
} from "@/lib/admin-session";

/**
 * Throws "Unauthorized" if the current request does not carry a valid admin
 * session cookie. Safe to call from server actions and route handlers.
 */
export async function requireAdmin(): Promise<void> {
  const cookieStore = await cookies();
  const session = cookieStore.get(ADMIN_COOKIE_NAME);
  if (!session?.value || !(await verifyAdminSession(session.value))) {
    throw new Error("Unauthorized");
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function isValidUUID(id: string): boolean {
  return UUID_RE.test(id);
}

/**
 * Escape HTML so user-supplied strings cannot break out of text nodes or
 * attributes when interpolated into server-rendered HTML strings (RSS, OG).
 */
export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Conservative domain validator for user-submitted site URLs. Blocks IPs in
 * every common notation, reserved ranges, cloud metadata endpoints, and
 * anything that doesn't look like a real public hostname. The generation
 * worker re-checks before fetching to defend against TOCTOU.
 */
export function isValidDomain(url: string): boolean {
  if (!url || url.length > 253) return false;
  if (!url.includes(".")) return false;
  if (/\s/.test(url)) return false;
  if (url.includes("..") || url.includes("[") || url.includes("]")) return false;
  if (/^[.\-]/.test(url) || /::/.test(url)) return false;
  if (/^0x/i.test(url) || /^0\d/.test(url)) return false;
  if (/^\d+$/.test(url)) return false;
  if (
    /^(localhost|127\.|10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.|169\.254\.|0\.)/i.test(
      url
    )
  ) {
    return false;
  }
  if (/\.(internal|local)$/i.test(url)) return false;
  if (/^(metadata\.google|instance-data|metadata)/i.test(url)) return false;
  return true;
}
