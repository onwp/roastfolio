import { escapeHtml } from "@/lib/auth";
import { render } from "@react-email/components";
import WelcomeEmail from "../../emails/welcome";
import PasswordResetEmail from "../../emails/password-reset";

let _client: any = null;
async function getClient() {
  if (!_client) {
    if (!process.env.POSTMARK_API_KEY) {
      throw new Error("POSTMARK_API_KEY environment variable is required");
    }
    const { ServerClient } = await import("postmark");
    _client = new ServerClient(process.env.POSTMARK_API_KEY);
  }
  return _client;
}

const FROM = () => process.env.POSTMARK_FROM_EMAIL || "noreply@roastfol.io";

export async function sendWelcomeEmail(to: string, name?: string) {
  const client = await getClient();
  const html = await render(WelcomeEmail({ name }));
  return client.sendEmail({
    From: FROM(),
    To: to,
    Subject: "Welcome to RoastFolio",
    HtmlBody: html,
    MessageStream: "outbound",
  });
}

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  if (!resetUrl.startsWith("http://") && !resetUrl.startsWith("https://")) {
    throw new Error("Invalid reset URL");
  }
  const client = await getClient();
  const html = await render(PasswordResetEmail({ resetUrl }));
  return client.sendEmail({
    From: FROM(),
    To: to,
    Subject: "Reset your RoastFolio password",
    HtmlBody: html,
    MessageStream: "outbound",
  });
}
