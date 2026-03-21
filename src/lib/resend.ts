import { Resend } from "resend";
import { escapeHtml } from "@/lib/auth";

let _resend: Resend | null = null;
function getResend(): Resend {
  if (!_resend) {
    if (!process.env.RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY environment variable is required");
    }
    _resend = new Resend(process.env.RESEND_API_KEY);
  }
  return _resend;
}

export async function sendWelcomeEmail(to: string, name?: string) {
  const safeName = name ? escapeHtml(name) : "";
  return getResend().emails.send({
    from: process.env.RESEND_FROM_EMAIL || "noreply@roastfol.io",
    to,
    subject: "Welcome to RoastFolio",
    html: `<h1>Welcome${safeName ? `, ${safeName}` : ""}!</h1><p>Your account has been created. Enjoy the roasts.</p>`,
  });
}

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  // Validate the reset URL is a proper HTTP(S) URL before escaping
  if (!resetUrl.startsWith("http://") && !resetUrl.startsWith("https://")) {
    throw new Error("Invalid reset URL");
  }
  const safeUrl = escapeHtml(resetUrl);
  return getResend().emails.send({
    from: process.env.RESEND_FROM_EMAIL || "noreply@roastfol.io",
    to,
    subject: "Reset your RoastFolio password",
    html: `<h1>Password Reset</h1><p>Click <a href="${safeUrl}">here</a> to reset your password. This link expires in 1 hour.</p>`,
  });
}
