import { cookies } from "next/headers";
import { verifySession } from "@/proxy";

export async function requireAdmin(): Promise<void> {
  const cookieStore = await cookies();
  const session = cookieStore.get("admin-session");
  if (!session?.value || !verifySession(session.value)) {
    throw new Error("Unauthorized");
  }
}

export function isValidUUID(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function isValidDomain(url: string): boolean {
  // Must contain a dot, no spaces, no path traversal, reasonable length
  return (
    url.length > 0 &&
    url.length <= 253 &&
    url.includes(".") &&
    !url.includes(" ") &&
    !url.includes("..") &&
    !/^[.\-]/.test(url) &&
    // Block IPv6 addresses and bracket notation
    !url.includes("[") &&
    !url.includes("]") &&
    // Block IPv6 colon notation but allow port numbers (domain:port)
    !/::/.test(url) &&
    // Block hex-encoded IPs (0x7f...)
    !url.match(/^0x/i) &&
    // Block octal IPs (0177...)
    !url.match(/^0\d/) &&
    // Block purely numeric hostnames (decimal IPs like 2130706433)
    !url.match(/^\d+$/) &&
    // Block private/internal ranges and cloud metadata endpoints
    !url.match(/^(localhost|127\.|10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.|169\.254\.|0\.)/i) &&
    !url.match(/\.(internal|local)$/i) &&
    !url.match(/^(metadata\.google|instance-data|metadata)/i)
  );
}
