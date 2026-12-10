import { Hono } from "hono";
import { sql } from "../db";
import { getAgentData, getAssetData, getRadarData, getTapeData } from "../lib/store";
import { runScan } from "../lib/scan";
import { getQuote, getSwapTransaction } from "../lib/jupiter";
import { z } from "zod";

export const apiRoutes = new Hono();

apiRoutes.get("/health", async (c) => {
  await sql`SELECT 1`;
  return c.json({ ok: true, service: "afterhours-api", time: new Date().toISOString() });
});

apiRoutes.get("/radar", async (c) => {
  return c.json(await getRadarData());
});

apiRoutes.get("/agent", async (c) => {
  return c.json(await getAgentData());
});

apiRoutes.post("/agent/run", async (c) => {
  await getRadarData();
  await runScan("live");
  return c.json(await getAgentData());
});

apiRoutes.get("/asset/:id", async (c) => {
  const asset = await getAssetData(c.req.param("id"));
  if (!asset) return c.json({ error: "Asset not found in the latest scan" }, 404);
  return c.json(asset);
});

apiRoutes.get("/tape", async (c) => {
  return c.json(await getTapeData());
});

const quoteQuery = z.object({
  mint: z.string().min(32).max(64),
  amount: z.coerce.number().positive().max(100_000).default(10_000),
});

apiRoutes.get("/quote", async (c) => {
  const parsed = quoteQuery.safeParse({
    mint: c.req.query("mint"),
    amount: c.req.query("amount") ?? 10_000,
  });
  if (!parsed.success) return c.json({ error: "Invalid mint or amount" }, 400);

  const asset = await sql`
    SELECT 1 FROM assets WHERE solana_mint = ${parsed.data.mint} LIMIT 1
  `;
  if (asset.length === 0) return c.json({ error: "Unknown Solana mint" }, 404);

  const quote = await getQuote(parsed.data.mint, parsed.data.amount);
  return c.json({
    size: parsed.data.amount,
    price: quote.price,
    impact: quote.impact,
    routes: quote.routes,
    fetchedAt: quote.fetchedAt,
  });
});

const swapBody = z.object({
  mint: z.string().min(32).max(64),
  amount: z.number().positive().max(10_000),
  userPublicKey: z.string().min(32).max(64),
});

apiRoutes.post("/swap", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = swapBody.safeParse(body);
  if (!parsed.success) return c.json({ error: "Invalid swap request" }, 400);

  const asset = await sql`
    SELECT 1 FROM assets WHERE solana_mint = ${parsed.data.mint} LIMIT 1
  `;
  if (asset.length === 0) return c.json({ error: "Unknown Solana mint" }, 400);

  const swapTransaction = await getSwapTransaction(
    parsed.data.mint,
    parsed.data.amount,
    parsed.data.userPublicKey,
  );
  return c.json({ swapTransaction });
});
