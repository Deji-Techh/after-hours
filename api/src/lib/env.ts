import { config } from "dotenv";
import { resolve } from "node:path";
import { z } from "zod";

// The API runs with cwd=api/ in development (root .env.local) and with real
// environment variables in production. Load both without failing on a miss.
config({ path: resolve(process.cwd(), "../.env.local") });
config({ path: resolve(process.cwd(), ".env.local") });
config();

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  COINGECKO_API_KEY: z.string().min(1),
  PORT: z.coerce.number().int().positive().default(3001),
  NODE_ENV: z.string().default("development"),
});

export const env = schema.parse(process.env);

export const CNBC_USER_AGENT =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121 Safari/537.36";
export const APP_USER_AGENT = "Afterhours/1.0 (+https://afterhours.app)";
