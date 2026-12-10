import { cached, fetchJson } from "./http";
import { round } from "./format";

const LITE = "https://lite-api.jup.ag";
export const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const TOKEN_DECIMALS = 8;

export interface JupiterQuote {
  inputMint: string;
  outputMint: string;
  inAmount: string;
  outAmount: string;
  priceImpactPct: string;
  routePlan?: unknown[];
}

export interface QuoteResult {
  data: JupiterQuote;
  fetchedAt: string;
  price: number | null;
  impact: number | null;
  routes: number;
}

export function getQuote(mint: string, amountUsd: number): Promise<QuoteResult> {
  const amount = Math.round(amountUsd * 1_000_000);
  return cached(`jup:${mint}:${amount}`, 30_000, async () => {
    const url = `${LITE}/swap/v1/quote?inputMint=${USDC_MINT}&outputMint=${encodeURIComponent(mint)}&amount=${amount}&slippageBps=50&swapMode=ExactIn`;
    const result = await fetchJson<JupiterQuote>(url);
    const out = Number(result.data.outAmount) / 10 ** TOKEN_DECIMALS;
    const price = out > 0 ? round(amountUsd / out, 4) : null;
    const impact = Number.isFinite(Number(result.data.priceImpactPct))
      ? round(Number(result.data.priceImpactPct) * 100, 3)
      : null;
    return {
      data: result.data,
      fetchedAt: result.fetchedAt,
      price,
      impact,
      routes: result.data.routePlan?.length ?? 0,
    };
  });
}

export async function getSwapTransaction(
  mint: string,
  amountUsd: number,
  userPublicKey: string,
): Promise<string> {
  const quote = await getQuote(mint, amountUsd);
  const result = await fetchJson<{ swapTransaction?: string; error?: string }>(
    `${LITE}/swap/v1/swap`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        quoteResponse: quote.data,
        userPublicKey,
        wrapAndUnwrapSol: true,
        dynamicComputeUnitLimit: true,
      }),
    },
  );
  if (!result.data.swapTransaction) {
    throw new Error(result.data.error ?? "Jupiter did not return a swap transaction");
  }
  return result.data.swapTransaction;
}
