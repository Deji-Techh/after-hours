# App Specification — Afterhours

**Target users:** Traders, RWA desks and xStock holders who need to know what tokenized US stocks are implying while the underlying market is closed, and what it actually costs to act.

**Roles:** visitor, trader

## Routes

### / — Radar

See the session state, the latest scan, and every watchlisted xStock with its token price, reference price, implied move, market-adjusted residual, liquidity and executable cost. Primary action: Open an asset.

- States: loading, empty, error, offline, success
- Preview path: `#/`

### /asset/:id — Asset

Inspect one tokenized stock: chart with the close line and session bands, fair-value panel, execution ladder, pool depth, evidence trail and a Phantom/Jupiter trade ticket. Primary action: Connect Phantom and request a swap quote.

- States: loading, empty, error, offline, success
- Preview path: `#/asset/nvidia`

### /agent — Agent

Watch the agent work: every five-minute run, policy thresholds, signals and stand-downs, plus the latest grounded brief with citation chips and a validation score. Primary action: Run a scan now.

- States: loading, empty, error, offline, success
- Preview path: `#/agent`

### /method — Method

Read the formulas, data sources, limitations, disclaimer and CoinGecko attribution behind every number. Primary action: Read the method.

- States: success
- Preview path: `#/method`

## Data model

### assets

- id: text primary key — CoinGecko RWA id, e.g. nvidia
- symbol: text — display ticker, e.g. NVDAx
- name: text — display name
- asset_type: text — stock, etf or commodity
- solana_mint: text unique — SPL mint address
- issuer: text — e.g. xStocks
- coingecko_token_id: text — e.g. nvidia-xstock
- image_url: text nullable
- active: boolean — included in the scan
- updated_at: timestamptz

### runs

- id: bigserial primary key
- started_at: timestamptz
- finished_at: timestamptz nullable
- status: text — running, ok, partial, error
- mode: text — live or backfill
- assets_scanned: integer
- signals_found: integer
- error: text nullable
- duration_ms: integer nullable

### snapshots

- id: bigserial primary key
- asset_id: text — references assets.id
- run_id: bigint — references runs.id
- taken_at: timestamptz
- token_price: numeric — pool mid price in USD
- reference_price: numeric — live, pre-market or last close
- reference_kind: text — live, pre_market, post_market or close
- reference_source: text — cnbc or nasdaq
- implied_move_bps: integer — token vs last close
- tracking_error_bps: integer — token vs live or pre-market reference
- residual_bps: integer — beta-adjusted move vs SPYx
- beta: numeric — 30-day beta to SPYx
- liquidity_usd: numeric — pool reserve
- volume_24h_usd: numeric
- exec_price_10k: numeric — Jupiter quote price for $10k
- exec_impact_bps: integer — Jupiter price impact for $10k
- confidence: integer — 0 to 100
- evidence: jsonb — endpoint, params, fetched_at and raw value per metric
- Relation: asset_id → assets.id
- Relation: run_id → runs.id

### signals

- id: bigserial primary key
- run_id: bigint — references runs.id
- asset_id: text — references assets.id
- kind: text — dislocation, implied_move, stale, resolved
- severity: text — info, watch, act
- stance: text — act, watch or stand_down
- headline: text
- metrics: jsonb
- evidence: jsonb
- created_at: timestamptz
- resolved_at: timestamptz nullable
- outcome_bps: integer nullable — entry vs next reference print
- Relation: run_id → runs.id
- Relation: asset_id → assets.id

### briefs

- id: bigserial primary key
- created_at: timestamptz
- run_id: bigint nullable — references runs.id
- model: text — e.g. deepseek-v4.1-flash
- content: text — the narrative
- citations: jsonb — evidence ids and matched values
- grounding_score: numeric — supported claims over total claims
- status: text — validated, fallback or error
- Relation: run_id → runs.id

### settings

- id: integer primary key — singleton
- watchlist: jsonb — asset ids
- thresholds: jsonb — residual, tracking error, liquidity and confidence bands
- updated_at: timestamptz

## Integrations

neon, vercel, coingecko, opencode-go

## Acceptance criteria

- [ ] A visitor opens the radar and sees at least one live Solana xStock with token price, reference price, implied move, liquidity and last scan time, all sourced from CoinGecko and the Solana pool.
- [ ] The session strip correctly shows open, pre-market, after-hours or weekend from the current UTC time and US market hours, and states the next boundary.
- [ ] The agent run log shows runs at five-minute intervals with status, assets scanned and signals found; the manual Run scan action creates a new run.
- [ ] Every displayed metric opens an evidence panel with source, endpoint, parameters, fetched-at timestamp and raw value.
- [ ] The asset page shows a live Jupiter execution ladder for $1k, $10k and $50k with average price, price impact and route.
- [ ] A visitor with Phantom can connect, request a Jupiter swap quote, sign it and see the transaction signature; without Phantom the ticket shows the quote and a connect prompt.
- [ ] The brief cites evidence ids and shows a grounding score; if the LLM fails or validation fails, a deterministic brief is shown without breaking the page.
- [ ] The radar, asset, agent and method screens work at 390px, 768px, 1024px and 1440px with no horizontal page scroll and no clipped actions.
- [ ] The empty, loading, error and offline states are reachable from the dev-only caide_state override, and the offline state uses the last cached snapshot with a visible timestamp.
- [ ] The README setup runs with a CoinGecko key and no other required secret; the LLM key is optional and the app falls back to the deterministic brief.

## Out of scope

- Autonomous trading or custody of funds
- User accounts, authentication or multi-tenant workspaces
- Portfolio PnL and tax reporting
- Multi-chain execution outside Solana
- WebSocket streaming; polling and server snapshots are enough
- A backtesting engine beyond the lightweight signal scorecard

> This file is generated from `.caide/app-spec.json`. Edit the JSON (or ask the agent to update it), then regenerate this copy.
