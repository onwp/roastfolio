import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  boolean,
  jsonb,
  index,
} from "drizzle-orm/pg-core";

export const posts = pgTable(
  "posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").unique().notNull(),
    siteName: text("site_name").notNull(),
    siteUrl: text("site_url").notNull(),
    siteFaviconUrl: text("site_favicon_url"),
    score: integer("score").notNull(),
    severity: text("severity").notNull(),
    siteType: text("site_type").notNull(),
    overallSummary: text("overall_summary").notNull(),
    pros: jsonb("pros").notNull().$type<string[]>().default([]),
    cons: jsonb("cons").notNull().$type<string[]>().default([]),
    suggestions: jsonb("suggestions").notNull().$type<string[]>().default([]),
    colorPalette: jsonb("color_palette").$type<string[]>(),
    typographyInfo: jsonb("typography_info").$type<{
      primaryFont?: string;
      secondaryFont?: string;
      notes?: string;
    }>(),
    status: text("status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    viewCount: integer("view_count").notNull().default(0),
    generationMeta: jsonb("generation_meta"),
  },
  (table) => [
    index("idx_posts_slug").on(table.slug),
    index("idx_posts_status").on(table.status),
    index("idx_posts_site_type").on(table.siteType),
    index("idx_posts_score").on(table.score),
    index("idx_posts_published_at").on(table.publishedAt),
    index("idx_posts_status_published").on(table.status, table.publishedAt),
  ]
);

export const sections = pgTable(
  "sections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    displayOrder: integer("display_order").notNull(),
    score: integer("score"),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("idx_sections_post_id").on(table.postId)]
);

export const screenshots = pgTable(
  "screenshots",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    sectionId: uuid("section_id").references(() => sections.id, {
      onDelete: "set null",
    }),
    viewport: text("viewport").notNull(),
    r2Url: text("r2_url").notNull(),
    r2Key: text("r2_key").notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    altText: text("alt_text"),
    displayOrder: integer("display_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_screenshots_post_id").on(table.postId),
    index("idx_screenshots_section_id").on(table.sectionId),
  ]
);

export const categories = pgTable("categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").unique().notNull(),
  slug: text("slug").unique().notNull(),
  description: text("description"),
  postCount: integer("post_count").notNull().default(0),
});

export const queue = pgTable(
  "queue",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    siteUrl: text("site_url").notNull(),
    siteName: text("site_name"),
    category: text("category"),
    status: text("status").notNull().default("pending"),
    errorMessage: text("error_message"),
    postId: uuid("post_id").references(() => posts.id, {
      onDelete: "set null",
    }),
    priority: integer("priority").notNull().default(0),
    retryCount: integer("retry_count").notNull().default(0),
    source: text("source"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_queue_status").on(table.status),
    index("idx_queue_priority").on(table.priority),
  ]
);

/**
 * better-auth core tables. Variable and SQL names match the adapter's defaults
 * so `drizzleAdapter(db, { provider: "pg" })` discovers them without extra
 * configuration. Subscription fields live on `user` so the Lemon Squeezy
 * webhook can annotate the same row better-auth writes on sign-up.
 */
export const user = pgTable(
  "user",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").unique().notNull(),
    emailVerified: boolean("email_verified").notNull().default(false),
    image: text("image"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    subscriptionStatus: text("subscription_status").notNull().default("free"),
    lemonSqueezyCustomerId: text("lemon_squeezy_customer_id"),
    lemonSqueezySubscriptionId: text("lemon_squeezy_subscription_id"),
  },
  (table) => [index("idx_user_email").on(table.email)]
);

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", {
    withTimezone: true,
  }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", {
    withTimezone: true,
  }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
