import { render } from "@react-email/components";
import type { ServerClient } from "postmark";
import WelcomeEmail from "../../emails/welcome";
import PasswordResetEmail from "../../emails/password-reset";
import { env } from "@/lib/env";

let clientPromise: Promise<ServerClient> | null = null;

async function getClient(): Promise<ServerClient> {
  if (!clientPromise) {
    const { POSTMARK_API_KEY } = env();
    if (!POSTMARK_API_KEY) {
      throw new Error("POSTMARK_API_KEY is required to send email");
    }
    clientPromise = import("postmark").then(
      ({ ServerClient: PostmarkClient }) => new PostmarkClient(POSTMARK_API_KEY)
    );
  }
  return clientPromise;
}

function fromAddress(): string {
  return env().POSTMARK_FROM_EMAIL ?? "noreply@roastfol.io";
}

/**
 * Send the welcome email after successful signup. Throws on transport errors
 * so callers can decide whether to surface or swallow the failure.
 */
export async function sendWelcomeEmail(to: string, name?: string) {
  const client = await getClient();
  const html = await render(WelcomeEmail({ name }));
  return client.sendEmail({
    From: fromAddress(),
    To: to,
    Subject: "Welcome to RoastFolio",
    HtmlBody: html,
    MessageStream: "outbound",
  });
}

/**
 * Send the password reset email. Refuses to send if the reset URL isn't an
 * absolute http(s) link so we can't be tricked into embedding `javascript:` or
 * data URIs in transactional mail.
 */
export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  if (!/^https?:\/\//i.test(resetUrl)) {
    throw new Error("Invalid reset URL");
  }
  const client = await getClient();
  const html = await render(PasswordResetEmail({ resetUrl }));
  return client.sendEmail({
    From: fromAddress(),
    To: to,
    Subject: "Reset your RoastFolio password",
    HtmlBody: html,
    MessageStream: "outbound",
  });
}
