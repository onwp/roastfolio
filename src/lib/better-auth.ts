import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";
import { account, session, user, verification } from "@/db/schema";
import { env } from "@/lib/env";
import { sendWelcomeEmail } from "@/lib/postmark";

const { BETTER_AUTH_SECRET, BETTER_AUTH_URL } = env();

export const auth = betterAuth({
  secret: BETTER_AUTH_SECRET,
  baseURL: BETTER_AUTH_URL,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification },
  }),
  emailAndPassword: { enabled: true },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
  user: {
    additionalFields: {
      subscriptionStatus: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
      },
      lemonSqueezyCustomerId: {
        type: "string",
        required: false,
        input: false,
      },
      lemonSqueezySubscriptionId: {
        type: "string",
        required: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (created) => {
          await sendWelcomeEmail(created.email, created.name).catch((err) => {
            console.error("Welcome email failed:", err);
          });
        },
      },
    },
  },
});
