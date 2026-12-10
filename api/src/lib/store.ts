import { sql } from "../db";
import { getMarketChart } from "./coingecko";
import { num } from "./format";
import { getQuote } from "./jupiter";
import { getReferences, type RefQuote } from "./reference";
import { runScan } from "./scan";
import { getSession } from "./session";
import {
  POLICY,
  type AgentPayload,
  type AssetPayload,
  type BriefCitation,
  type BriefContent,
  type EvidenceMap,
  type QuoteInfo,
  type RadarPayload,
  type RadarRow,
  type RunRow,
  type SignalRow,
  type SnapshotHistory,
  type Stance,
  type TapePayload,
} from "./types";

const FIVE_MINUTES = 5 * 60_000;

function iso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return String(value ?? "");
}

function rowFromSnapshot(r: Record<string, any>): RadarRow {
  const implied = num(r.implied_move_bps);
  const tracking = num(r.tracking_error_bps);
  const residual = num(r.residual_bps);
  const execImpact = num(r.exec_impact_bps);

  return {
    id: String(r.asset_id),
    symbol: String(r.symbol),
    name: String(r.name),
    tokenId: String(r.coingecko_token_id ?? ""),
    mint: String(r.solana_mint ?? ""),
    price: num(r.token_price) ?? 0,
    reference: num(r.reference_price),
    referenceKind: String(r.reference_kind ?? "close"),
    referenceSource: String(r.reference_source ?? "none"),
    implied: implied === null ? null : implied / 100,
    trackingError: tracking === null ? null : tracking / 100,
    residual: residual === null ? null : residual / 100,
    beta: num(r.beta) ?? 1,
    execPrice: num(r.exec_price_10k),
    execImpact: execImpact === null ? null : execImpact / 100,
    liquidity: num(r.liquidity_usd) ?? 0,
    volume24h: num(r.volume_24h_usd) ?? 0,
    confidence: Number(r.confidence ?? 0),
    stance: String(r.signal_stance ?? "stand_down") as Stance,
    assetType: String(r.asset_type ?? "stock"),
    image: String(r.image_url ?? ""),
    evidence: (r.evidence ?? {}) as EvidenceMap,
    updatedAt: iso(r.taken_at),
  };
}

function briefFrom(r: Record<string, any>): BriefContent {
  return {
    content: String(r.content),
    citations: (r.citations ?? []) as BriefCitation[],
    model: String(r.model),
    groundingScore: Number(r.grounding_score ?? 1),
    status: String(r.status),
    createdAt: iso(r.created_at),
  };
}

function runFrom(r: Record<string, any>): RunRow {
  return {
    id: Number(r.id),
    startedAt: iso(r.started_at),
    finishedAt: r.finished_at ? iso(r.finished_at) : null,
    status: String(r.status),
    mode: String(r.mode),
    assetsScanned: Number(r.assets_scanned ?? 0),
    signalsFound: Number(r.signals_found ?? 0),
    durationMs:
      r.duration_ms === null || r.duration_ms === undefined ? null : Number(r.duration_ms),
    error: r.error ? String(r.error) : null,
  };
}

function signalFrom(r: Record<string, any>, symbol?: string): SignalRow {
  return {
    id: Number(r.id),
    runId: Number(r.run_id),
    assetId: String(r.asset_id),
    symbol,
    kind: String(r.kind),
    severity: String(r.severity),
    stance: String(r.stance) as Stance,
    headline: String(r.headline),
    metrics: (r.metrics ?? {}) as Record<string, unknown>,
    evidence: (r.evidence ?? {}) as EvidenceMap,
    createdAt: iso(r.created_at),
  };
}

async function ensureFreshScan(): Promise<void> {
  const [latest] = await sql`
    SELECT id, started_at FROM runs
    WHERE status = 'ok'
    ORDER BY started_at DESC
    LIMIT 1
  `;
  if (!latest) {
    await runScan("live");
    return;
  }
  const age = Date.now() - new Date(latest.started_at).getTime();
  if (age > FIVE_MINUTES) {
    void runScan("live").catch(() => undefined);
  }
}

async function latestSuccessfulRun(): Promise<Record<string, any> | null> {
  const [run] = await sql`
    SELECT * FROM runs
    WHERE status = 'ok'
    ORDER BY started_at DESC
    LIMIT 1
  `;
  return run ?? null;
}

export async function getRadarData(): Promise<RadarPayload> {
  let run = await latestSuccessfulRun();
  let refreshing = false;
  if (!run) {
    await runScan("live");
    run = await latestSuccessfulRun();
  } else if (Date.now() - new Date(run.started_at).getTime() > FIVE_MINUTES) {
    refreshing = true;
    void runScan("live").catch(() => undefined);
  }
  if (!run) throw new Error("No successful scan yet");

  const [rowsRaw, briefRows, runsRaw] = await Promise.all([
    sql`
      SELECT s.*, a.symbol, a.name, a.solana_mint, a.coingecko_token_id, a.asset_type, a.image_url,
             sig.stance AS signal_stance
      FROM snapshots s
      JOIN assets a ON a.id = s.asset_id
      LEFT JOIN signals sig ON sig.run_id = s.run_id AND sig.asset_id = s.asset_id
      WHERE s.run_id = ${run.id}
      ORDER BY s.id
    `,
    sql`
      SELECT * FROM briefs
      WHERE run_id = ${run.id}
      ORDER BY created_at DESC
      LIMIT 1
    `,
    sql`
      SELECT id, started_at, finished_at, status, mode, assets_scanned, signals_found, duration_ms, error
      FROM runs
      ORDER BY started_at DESC
      LIMIT 10
    `,
  ]);
  const briefRaw = briefRows[0];

  const rows = rowsRaw.map(rowFromSnapshot);
  const summary = {
    scanned: Number(run.assets_scanned ?? rows.length),
    executable: rows.filter((row) => row.execImpact !== null && row.execImpact <= 0.5).length,
    signals: rows.filter((row) => row.stance !== "stand_down").length,
  };
  const lastScanAt = iso(run.started_at);

  return {
    runId: Number(run.id),
    rows,
    session: getSession(new Date()),
    summary,
    runs: runsRaw.map(runFrom),
    brief: briefRaw ? briefFrom(briefRaw) : null,
    lastScanAt,
    nextRunAt: new Date(new Date(run.started_at).getTime() + FIVE_MINUTES).toISOString(),
    universeCount: Number(run.assets_scanned ?? rows.length),
    policy: POLICY,
    refreshing,
  };
}

export async function getAgentData(): Promise<AgentPayload> {
  const radar = await getRadarData();
  const signalsRaw = await sql`
    SELECT * FROM signals
    WHERE run_id = ${radar.runId}
    ORDER BY created_at DESC
  `;
  const symbols = new Map(radar.rows.map((row) => [row.id, row.symbol]));
  return {
    ...radar,
    signals: signalsRaw.map((row) => signalFrom(row, symbols.get(String(row.asset_id)))),
  };
}

export async function getAssetData(id: string): Promise<AssetPayload | null> {
  await ensureFreshScan();

  const [raw] = await sql`
    SELECT s.*, a.symbol, a.name, a.solana_mint, a.coingecko_token_id, a.asset_type, a.image_url,
           sig.stance AS signal_stance
    FROM snapshots s
    JOIN assets a ON a.id = s.asset_id
    LEFT JOIN signals sig ON sig.run_id = s.run_id AND sig.asset_id = s.asset_id
    WHERE s.asset_id = ${id}
    ORDER BY s.id DESC
    LIMIT 1
  `;
  if (!raw) return null;

  const row = rowFromSnapshot(raw);

  const [chart, quotes, briefRaw, historyRaw] = await Promise.all([
    getMarketChart(row.tokenId, 1).catch(() => null),
    Promise.all(
      [1_000, 10_000, 50_000].map(async (size): Promise<QuoteInfo> => {
        try {
          const quote = await getQuote(row.mint, size);
          return {
            size,
            price: quote.price,
            impact: quote.impact,
            routes: quote.routes,
            fetchedAt: quote.fetchedAt,
          };
        } catch {
          return {
            size,
            price: null,
            impact: null,
            routes: 0,
            fetchedAt: new Date().toISOString(),
          };
        }
      }),
    ),
    sql`SELECT * FROM briefs ORDER BY created_at DESC LIMIT 1`,
    sql`
      SELECT taken_at, token_price, implied_move_bps, residual_bps, confidence
      FROM snapshots
      WHERE asset_id = ${id}
      ORDER BY id DESC
      LIMIT 6
    `,
  ]);

  const snapshots: SnapshotHistory[] = historyRaw.map((r) => ({
    takenAt: iso(r.taken_at),
    tokenPrice: num(r.token_price),
    implied: num(r.implied_move_bps) === null ? null : (num(r.implied_move_bps) as number) / 100,
    residual: num(r.residual_bps) === null ? null : (num(r.residual_bps) as number) / 100,
    confidence: num(r.confidence),
  }));

  return {
    row,
    history: chart?.data.prices ?? [],
    quotes,
    brief: briefRaw.length ? briefFrom(briefRaw[0]) : null,
    session: getSession(new Date()),
    snapshots,
  };
}

export async function getTapeData(): Promise<TapePayload> {
  const references: Record<string, RefQuote> = await getReferences().catch(() => ({}));
  const [latest] = await sql`
    SELECT started_at FROM runs
    WHERE status = 'ok'
    ORDER BY started_at DESC
    LIMIT 1
  `;

  const items = ["SPY", "NVDA", "MSTR", "COIN"]
    .map((symbol) => references[symbol])
    .filter((quote): quote is NonNullable<typeof quote> => Boolean(quote))
    .map((quote) => ({
      symbol: quote.symbol,
      price: quote.last,
      changePct: quote.changePct,
      status: quote.status,
      source: quote.source,
    }));

  return {
    items,
    session: getSession(new Date()),
    lastScanAt: latest ? iso(latest.started_at) : null,
    nextRunAt: latest
      ? new Date(new Date(latest.started_at).getTime() + FIVE_MINUTES).toISOString()
      : null,
  };
}
