import { neon } from "@neondatabase/serverless";
import { env } from "../lib/env";
import { SCHEMA_STATEMENTS } from "./schema";

export const sql = neon(env.DATABASE_URL);

let ready: Promise<void> | null = null;

export function ensureSchema(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      for (const statement of SCHEMA_STATEMENTS) {
        await sql(statement);
      }
    })();
  }
  return ready;
}
