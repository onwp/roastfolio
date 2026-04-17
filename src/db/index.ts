import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import { env } from "@/lib/env";

type DrizzleDb = ReturnType<typeof drizzle<typeof schema>>;

let cached: DrizzleDb | null = null;

function createDb(): DrizzleDb {
  const client = postgres(env().DATABASE_URL, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
  });
  return drizzle(client, { schema });
}

/**
 * Lazy-initialized drizzle client. Access via a Proxy so importing this
 * module during `next build` doesn't open a real DB connection.
 */
export const db = new Proxy({} as DrizzleDb, {
  get(_, prop) {
    if (!cached) cached = createDb();
    return Reflect.get(cached, prop);
  },
});
