import { sql } from "../db";
import {
  getCoin,
  getMarketChart,
  getPools,
  getXStockMarkets,
  type CoinMarket,
  type Pool,
} from "./coingecko";
import { clamp, num, pct, round, toBps, usdCompact } from "./format";
import { getQuote, USDC_MINT } from "./jupiter";
import { getReferences, type RefQuote } from "./reference";
import {
  POLICY,
  type BriefCitation,
  type BriefContent,
  type EvidenceMap,
  type RadarRow,
  type RunResult,
  type SignalInsert,
  type Stance,
} from "./types";

const WATCHLIST = [
  { symbol: "mstrx", ticker: "MSTR" },
  { symbol: "coinx", ticker: "COIN" },
  { symbol: "nvdax", ticker: "NVDA" },
  { symbol: "tslax", ticker: "TSLA" },
  { symbol: "spcxx", ticker: "" },
  { symbol: "googlx", ticker: "GOOGL" },
  { symbol: "aaplx", ticker: "AAPL" },
  { symbol: "spyx", ticker: "SPY" },
  { symbol: "qqqx", ticker: "QQQ" },
  { symbol: "amznx", ticker: "AMZN" },
] as const;

const TICKER_BY_SYMBOL: Record<string, string> = Object.fromEntries(
  WATCHLIST.filter((item) => item.ticker).map((item) => [item.symbol, item.ticker]),
);

let inFlight: Promise<RunResult> | null = null;

export function runScan(mode: "live" | "backfill" = "live"): Promise<RunResult> {
  if (inFlight) return inFlight;
  inFlight = executeScan(mode).finally(() => {
    inFlight = null;
  });
  return inFlight;
}

function displaySymbol(symbol: string): string {
  const raw = symbol.trim();
  if (raw.length > 1 && raw.toLowerCase().endsWith("x")) {
    return `${raw.slice(0, -1).toUpperCase()}x`;
  }
  return raw.toUpperCase();
}

function cleanName(name: string): string {
  return name
    .replace(/\s*\(.*?\)\s*$/, "")
    .replace(/\s*xstock$/i, "")
    .trim();
}

function returnsFromPrices(prices: [number, number][]): number[] {
  const returns: number[] = [];
  for (let index = 1; index < prices.length; index += 1) {
    const previous = prices[index - 1][1];
    const current = prices[index][1];
    if (previous > 0) returns.push(current / previous - 1);
  }
  return returns;
}

async function betaFor(
  coinId: string,
  spyReturns: number[],
): Promise<{ beta: number; fetchedAt: string }> {
  try {
    const chart = await getMarketChart(coinId, 30);
    const returns = returnsFromPrices(chart.data.prices);
    const n = Math.min(returns.length, spyReturns.length);
    if (n < 10) return { beta: 1, fetchedAt: chart.fetchedAt };

    const asset = returns.slice(-n);
    const market = spyReturns.slice(-n);
    const meanAsset = asset.reduce((sum, value) => sum + value, 0) / n;
    const meanMarket = market.reduce((sum, value) => sum + value, 0) / n;
    let covariance = 0;
    let variance = 0;
    for (let index = 0; index < n; index += 1) {
      covariance += (asset[index] - meanAsset) * (market[index] - meanMarket);
      variance += (market[index] - meanMarket) ** 2;
    }
    const beta = variance > 0 ? covariance / variance : 1;
    return { beta: round(clamp(beta, 0.2, 3), 2), fetchedAt: chart.fetchedAt };
  } catch {
    return { beta: 1, fetchedAt: new Date().toISOString() };
  }
}

function pickPool(pools: Pool[] | undefined): Pool | null {
  if (!pools || pools.length === 0) return null;
  return [...pools].sort(
    (a, b) => (num(b.attributes.reserve_in_usd) ?? 0) - (num(a.attributes.reserve_in_usd) ?? 0),
  )[0];
}

async function buildRow(
  item: (typeof WATCHLIST)[number],
  markets: CoinMarket[],
  marketsFetchedAt: string,
  references: Record<string, RefQuote>,
  spyReturns: number[],
): Promise<RadarRow | null> {
  const market = markets.find((entry) => entry.symbol.toLowerCase() === item.symbol);
  if (!market) return null;

  const coin = await getCoin(market.id);
  const mint = coin.data.platforms?.solana;
  if (!mint) return null;

  const [poolsResult, quoteResult, betaResult] = await Promise.all([
    getPools(mint).catch(() => null),
    getQuote(mint, 10_000).catch(() => null),
    item.ticker === "SPY"
      ? Promise.resolve({ beta: 1, fetchedAt: marketsFetchedAt })
      : betaFor(market.id, spyReturns),
  ]);

  const pool = pickPool(poolsResult?.data.data);
  const price = pool
    ? num(pool.attributes.base_token_price_usd)
    : num(market.current_price);
  if (price === null) return null;

  const reference = item.ticker ? references[item.ticker] : undefined;
  const close = reference?.close ?? null;
  const implied = close && close > 0 ? (price / close - 1) * 100 : null;
  const trackingError =
    reference?.live && reference.live > 0 ? (price / reference.live - 1) * 100 : null;
  const liquidity = pool ? num(pool.attributes.reserve_in_usd) ?? 0 : 0;
  const volume24h = pool
    ? num(pool.attributes.volume_usd?.h24) ?? 0
    : num(market.total_volume) ?? 0;

  const evidence: EvidenceMap = {
    [`CG-${market.id}`]: {
      source: "CoinGecko",
      endpoint: "/coins/markets?category=xstocks-ecosystem",
      params: { id: market.id, vs_currency: "usd" },
      fetchedAt: marketsFetchedAt,
      raw: `price=${market.current_price} USD; 24h_volume=${market.total_volume}; market_cap=${market.market_cap}`,
    },
    [`BETA-${market.id}`]: {
      source: "CoinGecko",
      endpoint: "/coins/{id}/market_chart?days=30",
      params: { id: market.id, days: 30, vs_currency: "usd" },
      fetchedAt: betaResult.fetchedAt,
      raw: `beta_to_SPYx=${betaResult.beta}`,
    },
  };

  if (pool) {
    evidence[`POOL-${mint.slice(0, 6)}`] = {
      source: "CoinGecko Onchain",
      endpoint: `/onchain/networks/solana/tokens/${mint}/pools`,
      params: { mint },
      fetchedAt: poolsResult?.fetchedAt ?? new Date().toISOString(),
      raw: `${pool.attributes.name}; reserve=${pool.attributes.reserve_in_usd}; 24h_volume=${pool.attributes.volume_usd?.h24}`,
    };
  }

  if (reference) {
    evidence[`REF-${reference.symbol}`] = {
      source: reference.source === "cnbc" ? "CNBC" : "Nasdaq",
      endpoint:
        reference.source === "cnbc"
          ? "quote.cnbc.com/quote-html-webservice/restQuote"
          : "api.nasdaq.com/api/quote",
      params: { symbol: reference.symbol },
      fetchedAt: reference.fetchedAt,
      raw: `last=${reference.last}; close=${reference.close}; status=${reference.status}`,
    };
  }

  if (quoteResult) {
    evidence[`JUP-${mint.slice(0, 6)}`] = {
      source: "Jupiter",
      endpoint: "/swap/v1/quote",
      params: { inputMint: USDC_MINT, outputMint: mint, amount: "10000 USDC" },
      fetchedAt: quoteResult.fetchedAt,
      raw: `outAmount=${quoteResult.data.outAmount}; priceImpactPct=${quoteResult.data.priceImpactPct}; routes=${quoteResult.routes}`,
    };
  }

  const assetType = /etf|trust|s&p|index/i.test(market.name) ? "etf" : "stock";

  return {
    id: market.id.replace(/-xstock$/, ""),
    symbol: displaySymbol(market.symbol),
    name: cleanName(market.name),
    tokenId: market.id,
    mint,
    price,
    reference: close,
    referenceKind: reference?.referenceKind ?? "close",
    referenceSource: reference?.source ?? "none",
    implied,
    trackingError,
    residual: null,
    beta: betaResult.beta,
    execPrice: quoteResult?.price ?? null,
    execImpact: quoteResult?.impact ?? null,
    liquidity,
    volume24h,
    confidence: 0,
    stance: "watch",
    assetType,
    image: market.image,
    evidence,
    updatedAt: new Date().toISOString(),
  };
}

function scoreConfidence(row: RadarRow): number {
  let score = 100;
  if (row.liquidity < 100_000) score -= 40;
  else if (row.liquidity < 500_000) score -= 20;
  else if (row.liquidity < 1_000_000) score -= 10;
  if (row.reference === null) score -= 30;
  if (row.referenceKind === "close" || row.referenceKind === "post_market") score -= 5;
  if (row.execImpact === null) score -= 15;
  else if (row.execImpact > 0.5) score -= 20;
  else if (row.execImpact > 0.2) score -= 8;
  if (row.volume24h < 50_000) score -= 10;
  return Math.round(clamp(score, 0, 100));
}

function decideStance(row: RadarRow): Stance {
  if (row.residual === null) {
    return row.liquidity >= POLICY.minLiquidity ? "watch" : "stand_down";
  }
  if (
    row.residual <= -POLICY.residualAct &&
    row.liquidity >= POLICY.minLiquidity &&
    row.execImpact !== null &&
    row.execImpact <= POLICY.maxExec &&
    row.confidence >= POLICY.minConfidence
  ) {
    return "act";
  }
  if (Math.abs(row.residual) >= POLICY.residualWatch) return "watch";
  return "stand_down";
}

function buildBrief(rows: RadarRow[]): BriefContent {
  const market = rows.find((row) => row.symbol === "SPYx");
  const act = rows.find((row) => row.stance === "act");
  const watch = rows.find((row) => row.stance === "watch" && row.residual !== null);
  const citations: BriefCitation[] = [];

  const addEvidence = (row: RadarRow | undefined, prefixes: string[]) => {
    if (!row) return;
    for (const [id, entry] of Object.entries(row.evidence)) {
      if (!prefixes.some((prefix) => id.startsWith(prefix))) continue;
      if (citations.some((citation) => citation.id === id)) continue;
      citations.push({ id, label: `${row.symbol} · ${entry.source}`, value: entry.raw });
    }
  };

  const tapeWord =
    market?.implied !== null && market?.implied !== undefined
      ? market.implied < -0.5
        ? "risk-off"
        : market.implied > 0.5
          ? "risk-on"
          : "flat"
      : "waiting on a reference";

  let content = `The tape is ${tapeWord}. ${market?.symbol ?? "SPYx"} is ${pct(market?.implied)} against the close; its beta-adjusted residual is ${pct(market?.residual)}.`;

  if (act) {
    content += ` ${act.symbol} clears the full act policy: ${pct(act.implied)} implied, ${pct(act.residual)} residual, ${usdCompact(act.liquidity)} of pool depth and ${act.execImpact?.toFixed(2) ?? "—"}% at $10k.`;
  } else {
    content += ` No asset clears the full act policy this scan (residual ≤ -${POLICY.residualAct}%, pool ≥ $1M, $10k impact ≤ 0.30%).`;
  }

  if (watch) {
    content += ` ${watch.symbol} sits at ${pct(watch.residual)} residual, on watch.`;
  }

  addEvidence(act, ["CG-", "POOL-", "REF-", "JUP-"]);
  addEvidence(market, ["REF-", "CG-"]);
  addEvidence(watch, ["CG-", "POOL-"]);

  if (citations.length > 0) {
    content += ` [${citations.map((citation) => citation.id).join("] [")}]`;
  }

  return {
    content,
    citations,
    model: "policy-engine",
    groundingScore: 1,
    status: "validated",
  };
}

function toSignal(row: RadarRow): SignalInsert {
  return {
    assetId: row.id,
    kind: row.stance === "act" ? "dislocation" : "implied_move",
    severity: row.stance === "act" ? "act" : "watch",
    stance: row.stance,
    headline: `${row.symbol} ${row.stance === "act" ? "clears" : "sits at"} ${pct(row.residual)} residual`,
    metrics: {
      implied: row.implied,
      residual: row.residual,
      beta: row.beta,
      execImpact: row.execImpact,
      liquidity: row.liquidity,
      confidence: row.confidence,
    },
    evidence: row.evidence,
  };
}

async function executeScan(mode: "live" | "backfill"): Promise<RunResult> {
  const startedAt = Date.now();
  const [run] = await sql`
    INSERT INTO runs (status, mode)
    VALUES ('running', ${mode})
    RETURNING id
  `;
  const runId = Number(run.id);

  try {
    const marketsResult = await getXStockMarkets();
    const markets = marketsResult.data;
    const references = await getReferences();
    const spyMarket = markets.find((market) => market.symbol === "spyx");

    let spyReturns: number[] = [];
    if (spyMarket) {
      try {
        const chart = await getMarketChart(spyMarket.id, 30);
        spyReturns = returnsFromPrices(chart.data.prices);
      } catch {
        spyReturns = [];
      }
    }

    const built = await Promise.all(
      WATCHLIST.map((item) =>
        buildRow(item, markets, marketsResult.fetchedAt, references, spyReturns).catch(
          () => null,
        ),
      ),
    );
    const rows = built.filter((row): row is RadarRow => row !== null);
    const spyRow = rows.find((row) => row.symbol === "SPYx");
    const spyImplied = spyRow?.implied ?? 0;

    for (const row of rows) {
      row.residual =
        row.implied === null
          ? null
          : row.implied - (row.symbol === "SPYx" ? 1 : row.beta) * spyImplied;
      row.confidence = scoreConfidence(row);
      row.stance = decideStance(row);
    }

    const order: Record<Stance, number> = { act: 0, watch: 1, stand_down: 2 };
    rows.sort(
      (a, b) =>
        order[a.stance] - order[b.stance] ||
        Math.abs(b.residual ?? 0) - Math.abs(a.residual ?? 0),
    );

    const signals = rows.filter((row) => row.stance !== "stand_down").map(toSignal);
    const brief = buildBrief(rows);
    const universeCount = markets.length;
    const durationMs = Date.now() - startedAt;

    for (const row of rows) {
      await sql`
        INSERT INTO assets (id, symbol, name, asset_type, solana_mint, issuer, coingecko_token_id, image_url, active, updated_at)
        VALUES (${row.id}, ${row.symbol}, ${row.name}, ${row.assetType}, ${row.mint}, 'xStocks', ${row.tokenId}, ${row.image}, true, now())
        ON CONFLICT (id) DO UPDATE SET
          symbol = EXCLUDED.symbol,
          name = EXCLUDED.name,
          asset_type = EXCLUDED.asset_type,
          solana_mint = EXCLUDED.solana_mint,
          issuer = EXCLUDED.issuer,
          coingecko_token_id = EXCLUDED.coingecko_token_id,
          image_url = EXCLUDED.image_url,
          active = true,
          updated_at = now()
      `;

      await sql`
        INSERT INTO snapshots (
          asset_id, run_id, token_price, reference_price, reference_kind, reference_source,
          implied_move_bps, tracking_error_bps, residual_bps, beta, liquidity_usd,
          volume_24h_usd, exec_price_10k, exec_impact_bps, confidence, evidence
        ) VALUES (
          ${row.id}, ${runId}, ${row.price}, ${row.reference}, ${row.referenceKind}, ${row.referenceSource},
          ${toBps(row.implied)}, ${toBps(row.trackingError)}, ${toBps(row.residual)}, ${row.beta},
          ${row.liquidity}, ${row.volume24h}, ${row.execPrice}, ${toBps(row.execImpact)},
          ${row.confidence}, ${JSON.stringify(row.evidence)}::jsonb
        )
      `;
    }

    for (const signal of signals) {
      await sql`
        INSERT INTO signals (run_id, asset_id, kind, severity, stance, headline, metrics, evidence)
        VALUES (
          ${runId}, ${signal.assetId}, ${signal.kind}, ${signal.severity}, ${signal.stance},
          ${signal.headline}, ${JSON.stringify(signal.metrics)}::jsonb,
          ${JSON.stringify(signal.evidence)}::jsonb
        )
      `;
    }

    await sql`
      INSERT INTO briefs (run_id, model, content, citations, grounding_score, status)
      VALUES (
        ${runId}, ${brief.model}, ${brief.content},
        ${JSON.stringify(brief.citations)}::jsonb, ${brief.groundingScore}, ${brief.status}
      )
    `;

    await sql`
      UPDATE runs SET
        finished_at = now(),
        status = 'ok',
        assets_scanned = ${universeCount},
        signals_found = ${signals.length},
        duration_ms = ${durationMs}
      WHERE id = ${runId}
    `;

    return { runId, rows, signals, brief, universeCount, durationMs };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await sql`
      UPDATE runs SET
        finished_at = now(),
        status = 'error',
        error = ${message.slice(0, 500)},
        duration_ms = ${Date.now() - startedAt}
      WHERE id = ${runId}
    `.catch(() => undefined);
    throw error;
  }
}
