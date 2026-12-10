import { serve } from "@hono/node-server";
import { app } from "./app";
import { ensureSchema } from "./db";
import { env } from "./lib/env";

ensureSchema()
  .then(() => {
    serve({ fetch: app.fetch, port: env.PORT }, (info) => {
      console.log(`[afterhours-api] listening on http://localhost:${info.port}`);
    });
  })
  .catch((error) => {
    console.error("[afterhours-api] schema migration failed", error);
    process.exit(1);
  });
