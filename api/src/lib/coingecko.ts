import { env } from "./env";
import { cached, fetchJson, type Fetched } from "./http";

const PRO = "https://pro-api.coingecko.com/api/v3";

function cg<T>(path: string, ttlMs: number): Promise<Fetched<T>> {
  return cached(`cg:${path}`, ttlMs, () =>
    fetchJson<T>(`${PRO}${path}`, {
      headers: { "x-cg-pro-api-key": env.COINGECKO_API_KEY },
    }),
  );
}

export interface CoinMarket {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  total_volume: number;
  price_change_percentage_24h: number | null;
}

export interface CoinDetail {
  id: string;
  symbol: string;
  name: string;
  platforms?: Record<string, string>;
  detail_platforms?: Record<string, { decimal_place?: number; contract_address?: string }>;
}

export interface RwaToken {
  id: string;
  symbol: string;
  name: string;
  platforms?: Record<string, string>;
  issuer_details?: { id?: string; name?: string };
}

export interface RwaDetail {
  id: string;
  symbol: string;
  name: string;
  asset_type: string;
  tokens: RwaToken[];
}

export interface PoolAttributes {
  name: string;
  address: string;
  base_token_price_usd: string;
  reserve_in_usd: string;
  volume_usd: { h24: string };
  transactions: { h24: { buys: number; sells: number; buyers: number; sellers: number } };
  pool_created_at: string;
}

export interface Pool {
  id: string;
  type: string;
  attributes: PoolAttributes;
  relationships?: { dex?: { data?: { id?: string } } };
}

export interface PoolsResponse {
  data: Pool[];
}

export interface MarketChart {
  prices: [number, number][];
}

export const getXStockMarkets = () =>
  cg<CoinMarket[]>(
    "/coins/markets?vs_currency=usd&category=xstocks-ecosystem&order=market_cap_desc&per_page=250&page=1&price_change_percentage=24h",
    5 * 60_000,
  );

export const getCoin = (id: string) =>
  cg<CoinDetail>(
    `/coins/${encodeURIComponent(id)}?localization=false&tickers=false&market_data=false&community_data=false&developer_data=false&sparkline=false`,
    24 * 60 * 60_000,
  );

export const getRwa = (id: string) =>
  cg<RwaDetail>(`/rwas/${encodeURIComponent(id)}?tokens=true`, 24 * 60 * 60_000);

export const getMarketChart = (id: string, days: number) =>
  cg<MarketChart>(
    `/coins/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=${days}`,
    days >= 30 ? 6 * 60 * 60_000 : 5 * 60_000,
  );

export const getPools = (mint: string) =>
  cg<PoolsResponse>(
    `/onchain/networks/solana/tokens/${encodeURIComponent(mint)}/pools`,
    60_000,
  );
