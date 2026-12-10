import { CNBC_USER_AGENT } from "./env";
import { num } from "./format";
import { cached, fetchJson } from "./http";

export interface RefQuote {
  symbol: string;
  last: number | null;
  previousClose: number | null;
  close: number | null;
  live: number | null;
  changePct: number | null;
  status: string;
  referenceKind: "live" | "pre_market" | "post_market" | "close";
  source: "cnbc" | "nasdaq";
  extended?: { last: number | null; type: string; changePct: number | null };
  fetchedAt: string;
}

export const REFERENCE_SYMBOLS = [
  "SPY",
  "NVDA",
  "MSTR",
  "COIN",
  "TSLA",
  "AAPL",
  "GOOGL",
  "QQQ",
  "AMZN",
  "META",
  "CRCL",
] as const;

type CnbcQuote = {
  symbol: string;
  last?: string;
  previous_day_closing?: string;
  change_pct?: string;
  curmktstatus?: string;
  ExtendedMktQuote?: { last?: string; type?: string; change_pct?: string };
};

type CnbcResponse = {
  FormattedQuoteResult?: { FormattedQuote?: CnbcQuote[] | CnbcQuote };
};

let lastGood: Record<string, RefQuote> | null = null;

function parseCnbc(data: CnbcResponse, fetchedAt: string): Record<string, RefQuote> {
  const raw = data.FormattedQuoteResult?.FormattedQuote;
  const quotes = Array.isArray(raw) ? raw : raw ? [raw] : [];
  const map: Record<string, RefQuote> = {};

  for (const q of quotes) {
    if (!q.symbol) continue;
    const status = String(q.curmktstatus ?? "CLOSED").toUpperCase();
    const isLive = status.includes("REG");
    const ext = q.ExtendedMktQuote;
    const isPre = status.includes("PRE") || String(ext?.type ?? "").includes("PRE");
    const last = num(q.last);
    const previousClose = num(q.previous_day_closing);
    const close = isLive || isPre ? previousClose ?? last : last ?? previousClose;
    const live = isLive ? last : isPre ? num(ext?.last) : null;
    const referenceKind: RefQuote["referenceKind"] = isLive
      ? "live"
      : isPre
        ? "pre_market"
        : status.includes("POST")
          ? "post_market"
          : "close";

    map[q.symbol] = {
      symbol: q.symbol,
      last,
      previousClose,
      close,
      live,
      changePct: num(q.change_pct),
      status,
      referenceKind,
      source: "cnbc",
      extended: ext
        ? { last: num(ext.last), type: String(ext.type ?? ""), changePct: num(ext.change_pct) }
        : undefined,
      fetchedAt,
    };
  }
  return map;
}

async function getNasdaqQuote(symbol: string): Promise<RefQuote | null> {
  try {
    const info = await cached(`ndq:info:${symbol}`, 60_000, () =>
      fetchJson<{
        data?: {
          primaryData?: { lastSalePrice?: string; percentageChange?: string };
          marketStatus?: string;
        };
      }>(`https://api.nasdaq.com/api/quote/${symbol}/info?assetclass=stocks`, {
        headers: { "user-agent": CNBC_USER_AGENT, accept: "application/json" },
      }),
    );

    const to = new Date();
    const from = new Date(to.getTime() - 12 * 24 * 60 * 60_000);
    const fmt = (d: Date) => d.toISOString().slice(0, 10);
    const hist = await cached(`ndq:hist:${symbol}`, 60 * 60_000, () =>
      fetchJson<{
        data?: { tradesTable?: { rows?: { date: string; close: string }[] } };
      }>(
        `https://api.nasdaq.com/api/quote/${symbol}/historical?assetclass=stocks&fromdate=${fmt(from)}&todate=${fmt(to)}&limit=20`,
        { headers: { "user-agent": CNBC_USER_AGENT, accept: "application/json" } },
      ),
    );

    const rows = hist.data.data?.tradesTable?.rows ?? [];
    const close = rows.length ? num(rows[0].close) : null;
    const last = num(info.data.data?.primaryData?.lastSalePrice);
    const changePct = num(info.data.data?.primaryData?.percentageChange);
    const status = String(info.data.data?.marketStatus ?? "CLOSED");
    const isLive = status.toLowerCase().includes("trading");

    return {
      symbol,
      last,
      previousClose: close,
      close,
      live: isLive ? last : null,
      changePct,
      status,
      referenceKind: isLive ? "live" : "close",
      source: "nasdaq",
      fetchedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

async function getNasdaqFallback(): Promise<Record<string, RefQuote>> {
  const settled = await Promise.allSettled(
    REFERENCE_SYMBOLS.map((symbol) => getNasdaqQuote(symbol)),
  );
  const map: Record<string, RefQuote> = {};
  for (const item of settled) {
    if (item.status === "fulfilled" && item.value) map[item.value.symbol] = item.value;
  }
  return map;
}

export async function getReferences(): Promise<Record<string, RefQuote>> {
  try {
    const data = await cached("references:cnbc", 45_000, () => {
      const symbols = REFERENCE_SYMBOLS.join("|");
      return fetchJson<CnbcResponse>(
        `https://quote.cnbc.com/quote-html-webservice/restQuote/symbolType/symbol?symbols=${encodeURIComponent(symbols)}&requestMethod=itv&noform=1&partnerId=2&fund=1&exthrs=1&output=json&events=1`,
        { headers: { "user-agent": CNBC_USER_AGENT, accept: "application/json" } },
      );
    });
    const map = parseCnbc(data.data, data.fetchedAt);
    if (Object.keys(map).length > 0) lastGood = map;
    return map;
  } catch {
    if (lastGood) return lastGood;
    const fallback = await getNasdaqFallback();
    if (Object.keys(fallback).length > 0) {
      lastGood = fallback;
      return fallback;
    }
    return {};
  }
}
