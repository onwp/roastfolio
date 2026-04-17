import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyWebhookSignature } from "@/lib/lemonsqueezy";
import { db } from "@/db";
import { user } from "@/db/schema";
import { eq } from "drizzle-orm";

/**
 * Minimal shape we need from a Lemon Squeezy subscription webhook. The Lemon
 * Squeezy payload is much richer; we parse only the fields we act on and
 * ignore the rest so payload changes on their side don't break us.
 */
const webhookSchema = z.object({
  meta: z.object({
    event_name: z.string(),
  }),
  data: z.object({
    id: z.union([z.string(), z.number()]).transform(String),
    attributes: z
      .object({
        status: z.string().optional(),
        user_email: z.string().email().optional(),
        customer_id: z.union([z.string(), z.number()]).optional(),
      })
      .passthrough(),
  }),
});

const LS_STATUS_MAP: Record<string, string> = {
  active: "pro",
  paused: "paused",
  past_due: "past_due",
  unpaid: "past_due",
  on_trial: "pro",
};

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("x-signature") ?? "";

  if (!verifyWebhookSignature(body, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let rawEvent: unknown;
  try {
    rawEvent = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = webhookSchema.safeParse(rawEvent);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Malformed webhook payload" },
      { status: 400 }
    );
  }

  const event = parsed.data;
  const eventName = event.meta.event_name;
  const { attributes } = event.data;
  const email = attributes.user_email;
  const customerId =
    attributes.customer_id !== undefined ? String(attributes.customer_id) : null;
  const subscriptionId = event.data.id;

  if (!email) {
    return NextResponse.json({ error: "No email in event" }, { status: 400 });
  }

  switch (eventName) {
    case "subscription_created":
    case "subscription_updated": {
      const subscriptionStatus =
        LS_STATUS_MAP[attributes.status ?? ""] ?? "pro";
      const result = await db
        .update(user)
        .set({
          subscriptionStatus,
          lemonSqueezyCustomerId: customerId,
          lemonSqueezySubscriptionId: subscriptionId,
          updatedAt: new Date(),
        })
        .where(eq(user.email, email))
        .returning({ id: user.id });
      if (result.length === 0) {
        console.warn(
          `Webhook: no user found for email, subscription not applied`
        );
      }
      break;
    }

    case "subscription_cancelled":
    case "subscription_expired": {
      const result = await db
        .update(user)
        .set({
          subscriptionStatus: "cancelled",
          updatedAt: new Date(),
        })
        .where(eq(user.email, email))
        .returning({ id: user.id });
      if (result.length === 0) {
        console.warn(
          `Webhook: no user found for email, cancellation not applied`
        );
      }
      break;
    }

    case "subscription_payment_failed":
      console.warn("Webhook: subscription payment failed", { email });
      break;

    default:
      // Unhandled event types are acknowledged so Lemon Squeezy doesn't retry.
      break;
  }

  return NextResponse.json({ received: true });
}
