# AI Rules — after-hours (website)

- Stack: Vite + React 19 + Tailwind CSS v4 + React Router (HashRouter) + zustand + React Query.
  The secure API lives in `api/` (Hono + Neon Postgres) and is proxied at `/api` in dev.
- Commands: `bun run dev` (API + Vite), `bun run build` (tsc + build), `bun run test` (vitest),
  `bun run test:e2e` (playwright), `bun run lint` (tsc --noEmit), `bun run api:typecheck`,
  `bun run db:migrate`.
- Paths: routes in `src/pages/` (add a Route in `src/App.tsx`); app shell/domain components in
  `src/components/app/`; the approved night-desk kit in `src/pack/night.css` + `src/pack/night.tsx`;
  API routes in `api/src/routes/`; data clients in `api/src/lib/`; schema in `api/src/db/schema.ts`.
- Secrets: `DATABASE_URL` and `COINGECKO_API_KEY` are server-only and read from the root
  `.env.local` by the API. Never reference them from `src/`. The client uses `VITE_API_URL` only.
- Product spec: `.caide/app-spec.json` is authoritative for routes, entities and acceptance
  criteria; it is rendered to `.caide/spec.md`. Do not add a route or table the spec does not name
  without updating the spec first.
- Design: the app is the approved **Night Desk** direction (warm charcoal, amber after-hours, mono
  data, flat hairlines, no glow/pills). It extends the Verity Glow pack via `src/pack/night.css`
  and `src/pack/night.tsx`; marketing pack components stay in `src/pack/components.tsx`.
- Tailwind v4 is wired through `@tailwindcss/vite` in `vite.config.ts`. Keep that plugin; without it
  utilities silently do nothing. Vite proxies `/api` to the API.
- Every route renders inside `Layout` inside `ErrorBoundary`; keep both mounted. The routes are
  `/`, `/asset/:id`, `/agent`, `/method`.
- Agent loop: the API ensures a scan if the latest successful run is older than five minutes; stale
  snapshots refresh in the background and the UI shows the last one with a `refreshing` flag. The
  manual **Run scan** is `POST /api/agent/run`. The policy engine decides the stance.
- Evidence: every snapshot stores source, endpoint, parameters, fetched-at and raw value. The read
  and UI cite evidence ids. No fabricated numbers; the API returns empty or null when a source fails.
- States: loading, empty, error and offline are implemented with `Skeleton`/`EmptyState`/retry
  surfaces. `useScenarioState()` reads the dev-only `?caide_state=` override.
- Add e2e coverage in `e2e/` for new user flows.
