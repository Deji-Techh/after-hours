import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { apiRoutes } from "./routes/api";

export const app = new Hono();

app.use("*", cors());
app.use("*", logger());
app.route("/api", apiRoutes);

app.notFound((c) => c.json({ error: "Not found" }, 404));
app.onError((error, c) => {
  const message = error instanceof Error ? error.message : "Unexpected error";
  console.error("[api]", message);
  return c.json({ error: message }, 500);
});
