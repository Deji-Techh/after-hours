# Afterhours

**The night desk for tokenized stocks on Solana.**

Tokenized US stocks trade 24/7, but the underlying market does not. Afterhours scans the Solana
xStock book every five minutes, compares the token price to the official close, separates the move
that the market explains from the residual, and quotes what it actually costs to trade before it
logs a stance.

Built for the **Long Tail: AI Agents with CoinGecko Data** hackathon.

![Radar at 1440px](docs/screenshots/radar-1440.png)

![Radar at 768px](docs/screenshots/radar-768.png)

## What it does

- **Radar** (`/`): the session state, the latest scan, and every watchlisted xStock with token
  price, close, implied move, market-adjusted residual, executable cost and stance.
- **Asset** (`/asset/:id`): the chart, fair-value panel, live Jupiter execution ladder, pool
  depth, evidence trail and a Phantom trade ticket.
- **Agent** (`/agent`): the five-minute run log, deterministic policy, signals and stand-downs,
  and the latest grounded read.
- **Method** (`/method`): the formulas, data sources, limits and attribution.

The policy engine decides `act`, `watch` or `stand down`. The written read explains the decision;
it never changes it.

## Run it

Prerequisites: Bun, Node 20+, a Postgres database (Neon), and a CoinGecko API key. The onchain pool
endpoints need a Pro/Analyst key; the rest works on a Demo key with tighter limits.

```bash
bun install
bun install --cwd api
cp .env.example .env.local
# Fill DATABASE_URL and COINGECKO_API_KEY. OPENCODE_API_KEY is optional.
bun run dev
```

`bun run dev` starts the Hono API on `http://localhost:3001` and the Vite app on
`http://localhost:5173`. Vite proxies `/api` to the API. The API creates its schema on boot; run
`bun run db:migrate` to do it explicitly.

Other commands:

```bash
bun run build          # typecheck + production build
bun run lint           # tsc --noEmit
bun run test           # vitest
bun run test:e2e       # playwright
bun run api:typecheck  # the API's tsc
```

The first scan is slow while it warms CoinGecko's coin, beta, pool and quote caches. Later scans and
page loads reuse the snapshot; stale runs refresh in the background. The preview starts on the last
snapshot when one exists.

## How CoinGecko API is used

CoinGecko is the data layer, not a decoration:

| Need | Endpoint |
| --- | --- |
| xStock universe, prices, volume, market cap | `/coins/markets?category=xstocks-ecosystem` |
| Solana mint and token metadata | `/coins/{id}` |
| 30-day beta history to SPYx | `/coins/{id}/market_chart?days=30` |
| Solana pool, reserve and 24h volume | `/onchain/networks/solana/tokens/{mint}/pools` |
| RWA identity (issuer, token, asset type) | `/rwas/{id}?tokens=true` |

Every number in a snapshot stores its source, endpoint, parameters, fetch time and raw value. The
read cites those evidence records by id. The app sends `x-cg-pro-api-key` from the server only; the
browser never sees the key.

Reference prices come from CNBC's quote API (live, pre-market and close) with Nasdaq quote and
historical as a fallback. Execution prices come from Jupiter. Pool data is also available through
GeckoTerminal.

## How Solana is used

- Solana SPL mints are resolved from CoinGecko and stored with each asset.
- The Radar and Asset pages price the executable venue, not a CEX ticker.
- Phantom connects the user's wallet (`window.phantom.solana`).
- The Asset ticket requests a live Jupiter `/swap/v1/quote` for $1k, $10k and $50k, then a
  `/swap/v1/swap` transaction the user signs in Phantom. Afterhours never holds funds.
- Signed swaps are capped at $10k for the demo. Quotes above that are visible but not signable.

## The agent

Every scan:

1. Resolves the xStock universe and the Solana mints.
2. Pulls the underlying reference and the onchain pool.
3. Computes the implied move, a 30-day beta to SPYx, the residual, the $10k Jupiter impact and a
   confidence score.
4. Applies the policy: `act` needs residual <= -2%, pool >= $1M, $10k impact <= 0.30% and
   confidence >= 65. `watch` is |residual| >= 1%. Everything else stands down.
5. Stores the run, snapshots, signals and read. The UI reads the latest successful run; the manual
   **Run scan** button creates a new one.

The API refreshes a stale snapshot in the background, so a page load never blocks on a scan.

## Grounding

The deterministic read is built from the same evidence records the UI shows. It cites record ids and
the UI displays the verification count. An LLM narrator is optional (`OPENCODE_API_KEY`), receives
only the evidence bundle, and cannot change the stance; if it fails, the deterministic read remains.

## Limits

- Reference prices are public quote endpoints; if they are stale or rate-limited, confidence drops
  and the row can stand down.
- A thin pool can lag a fast market. The executable quote is the cost of acting.
- Beta is a 30-day estimate; the residual is a model, not a guarantee of fair value.
- The first scan warms caches and takes longer than the five-minute steady state.
- Not investment advice. You sign every transaction in your own wallet.

## Attribution

Market and onchain data from the [CoinGecko API](https://www.coingecko.com/en/api), including the
RWA dataset and Solana onchain endpoints. Pool data is also available through GeckoTerminal.
Reference prices from CNBC and Nasdaq. Swap routing from Jupiter. Attribution follows the
[CoinGecko attribution guide](https://brand.coingecko.com/resources/attribution-guide).

Built for the Long Tail hackathon. The project was created for this hackathon in December 2026.
