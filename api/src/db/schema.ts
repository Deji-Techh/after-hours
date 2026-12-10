/**
 * The app's persisted model. These statements are idempotent and run on API
 * startup, so a fresh Neon branch is ready on first boot.
 */
export const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS assets (
    id text PRIMARY KEY,
    symbol text NOT NULL,
    name text NOT NULL,
    asset_type text NOT NULL DEFAULT 'stock',
    solana_mint text UNIQUE,
    issuer text,
    coingecko_token_id text,
    image_url text,
    active boolean NOT NULL DEFAULT true,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS runs (
    id bigserial PRIMARY KEY,
    started_at timestamptz NOT NULL DEFAULT now(),
    finished_at timestamptz,
    status text NOT NULL DEFAULT 'running',
    mode text NOT NULL DEFAULT 'live',
    assets_scanned integer NOT NULL DEFAULT 0,
    signals_found integer NOT NULL DEFAULT 0,
    error text,
    duration_ms integer
  )`,
  `CREATE TABLE IF NOT EXISTS snapshots (
    id bigserial PRIMARY KEY,
    asset_id text NOT NULL REFERENCES assets(id),
    run_id bigint NOT NULL REFERENCES runs(id),
    taken_at timestamptz NOT NULL DEFAULT now(),
    token_price numeric,
    reference_price numeric,
    reference_kind text,
    reference_source text,
    implied_move_bps integer,
    tracking_error_bps integer,
    residual_bps integer,
    beta numeric,
    liquidity_usd numeric,
    volume_24h_usd numeric,
    exec_price_10k numeric,
    exec_impact_bps integer,
    confidence integer,
    evidence jsonb NOT NULL DEFAULT '{}'::jsonb
  )`,
  `CREATE TABLE IF NOT EXISTS signals (
    id bigserial PRIMARY KEY,
    run_id bigint NOT NULL REFERENCES runs(id),
    asset_id text NOT NULL REFERENCES assets(id),
    kind text NOT NULL,
    severity text NOT NULL,
    stance text NOT NULL,
    headline text NOT NULL,
    metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
    evidence jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    resolved_at timestamptz,
    outcome_bps integer
  )`,
  `CREATE TABLE IF NOT EXISTS briefs (
    id bigserial PRIMARY KEY,
    created_at timestamptz NOT NULL DEFAULT now(),
    run_id bigint REFERENCES runs(id),
    model text NOT NULL,
    content text NOT NULL,
    citations jsonb NOT NULL DEFAULT '[]'::jsonb,
    grounding_score numeric NOT NULL DEFAULT 1,
    status text NOT NULL DEFAULT 'validated'
  )`,
  `CREATE TABLE IF NOT EXISTS settings (
    id integer PRIMARY KEY,
    watchlist jsonb NOT NULL DEFAULT '[]'::jsonb,
    thresholds jsonb NOT NULL DEFAULT '{}'::jsonb,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS runs_started_at_idx ON runs (started_at DESC)`,
  `CREATE INDEX IF NOT EXISTS snapshots_run_id_idx ON snapshots (run_id)`,
  `CREATE INDEX IF NOT EXISTS snapshots_asset_id_idx ON snapshots (asset_id)`,
  `CREATE INDEX IF NOT EXISTS signals_run_id_idx ON signals (run_id)`,
  `INSERT INTO settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING`,
];

export const SCHEMA_SQL = SCHEMA_STATEMENTS.join(";\n\n") + ";\n";
