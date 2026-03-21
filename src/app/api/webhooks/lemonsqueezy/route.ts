import { NextRequest, NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/lemonsqueezy";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("x-signature") ?? "";

  if (!verifyWebhookSignature(body, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let event: Record<string, unknown>;
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const eventName = (event.meta as Record<string, unknown>)?.event_name;
  const data = event.data as Record<string, unknown> | undefined;
  const attributes = data?.attributes as Record<string, unknown> | undefined;
  const email = attributes?.user_email as string | undefined;
  const customerId = (attributes?.customer_id as number | undefined)?.toString();
  const subscriptionId = (data?.id as string | undefined)?.toString();

  if (!email) {
    return NextResponse.json({ error: "No email in event" }, { status: 400 });
  }

  switch (eventName) {
    case "subscription_created":
    case "subscription_updated": {
      // Map LemonSqueezy subscription status to our status
      const lsStatus = attributes?.status as string | undefined;
      const statusMap: Record<string, string> = {
        active: "pro",
        paused: "paused",
        past_due: "past_due",
        unpaid: "past_due",
        on_trial: "pro",
      };
      const subscriptionStatus = statusMap[lsStatus ?? ""] ?? "pro";

      const result = await db
        .update(users)
        .set({
          subscriptionStatus,
          lemonSqueezyCustomerId: customerId,
          lemonSqueezySubscriptionId: subscriptionId,
          updatedAt: new Date(),
        })
        .where(eq(users.email, email))
        .returning({ id: users.id });
      if (result.length === 0) {
        console.warn(`Webhook: no user found for provided email, subscription not applied`);
      }
      break;
    }

    case "subscription_cancelled":
    case "subscription_expired": {
      const result = await db
        .update(users)
        .set({
          subscriptionStatus: "cancelled",
          updatedAt: new Date(),
        })
        .where(eq(users.email, email))
        .returning({ id: users.id });
      if (result.length === 0) {
        console.warn(`Webhook: no user found for provided email, cancellation not applied`);
      }
      break;
    }

    case "subscription_payment_failed":
      console.warn("Webhook: subscription payment failed");
      break;

    default:
      console.log(`Unhandled Lemon Squeezy event: ${eventName}`);
  }

  return NextResponse.json({ received: true });
}
