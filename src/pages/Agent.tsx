import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Stance } from "../pack/night";
import { useAgent, useRunScan } from "../lib/queries";
import { useScenarioState } from "../lib/scenario";
import { resolveViewState } from "../lib/view";
import {
  fmtCountdown,
  fmtDuration,
  fmtPct,
  fmtTimeShort,
  fmtTimeUtc,
} from "../lib/format";
import { useNow } from "../lib/session";
import type { EvidenceMap } from "../lib/types";
import EvidenceDialog from "../components/app/EvidenceDialog";
import SummaryStrip from "../components/app/SummaryStrip";

type SignalFilter = "all" | "act" | "watch";

export default function Agent() {
  const query = useAgent();
  const scenario = useScenarioState();
  const scan = useRunScan();
  const now = useNow(1000);
  const [filter, setFilter] = useState<SignalFilter>("all");
  const [evidence, setEvidence] = useState<{ open: boolean; focus?: string }>({ open: false });

  const data = query.data;
  const rows = data?.rows ?? [];
  const signals = data?.signals ?? [];
  const view = resolveViewState({
    scenario,
    isLoading: query.isLoading,
    isError: query.isError,
    hasData: Boolean(data),
    isEmpty: !data || data.runs.length === 0,
  });

  const allEvidence = useMemo(
    () =>
      Object.assign(
        {},
        ...rows.map((row) => row.evidence),
        ...signals.map((signal) => signal.evidence),
      ) as EvidenceMap,
    [rows, signals],
  );

  const visibleSignals = useMemo(() => {
    if (filter === "act") return signals.filter((signal) => signal.stance === "act");
    if (filter === "watch") return signals.filter((signal) => signal.stance === "watch");
    return signals;
  }, [filter, signals]);

  const next = data?.nextRunAt ? new Date(data.nextRunAt).getTime() - now.getTime() : null;
  const brief = data?.brief ?? null;
  const openEvidence = (focusId?: string) => setEvidence({ open: true, focus: focusId });

  if (view === "loading") {
    return (
      <main className="page">
        <div className="page-head">
          <div>
            <h1>Agent</h1>
            <p className="sub">Loading the latest runs and the read.</p>
          </div>
        </div>
        <div className="agent-grid">
          <div className="agent-main">
            <div className="agent-section">
              <div className="sk" style={{ width: "30%" }} />
              <div className="sk" style={{ width: "90%", marginTop: 10 }} />
              <div className="sk" style={{ width: "75%", marginTop: 6 }} />
            </div>
            <div className="agent-section">
              <div className="sk" style={{ width: "25%" }} />
              <div className="sk" style={{ width: "100%", marginTop: 10 }} />
              <div className="sk" style={{ width: "100%", marginTop: 6 }} />
            </div>
          </div>
          <div className="agent-side">
            <div className="agent-section">
              <div className="sk" style={{ width: "40%" }} />
              <div className="sk" style={{ width: "90%", marginTop: 10 }} />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!data || view === "empty" || view === "error") {
    return (
      <main className="page">
        <div className="page-head">
          <div>
            <h1>Agent</h1>
            <p className="sub">
              Every five minutes the policy engine scans the Solana xStock book, writes a brief
              and logs the run.
            </p>
          </div>
        </div>
        <div className="state-box" style={{ marginTop: 18 }}>
          <h2>{view === "error" ? "The agent could not load" : "No runs yet"}</h2>
          <p>
            {view === "error"
              ? query.error instanceof Error
                ? query.error.message
                : "The API did not return the agent state."
              : "Run the first scan. It takes a few seconds while CoinGecko, the pool and Jupiter answer."}
          </p>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => scan.mutate()}
            disabled={scan.isPending}
          >
            {scan.isPending ? "Scanning…" : "Run scan now"}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1>Agent</h1>
          <p className="sub">
            Every five minutes the policy engine scans the Solana xStock book, writes a brief and
            logs the run. The model narrates; the policy decides.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => scan.mutate()}
            disabled={scan.isPending}
          >
            {scan.isPending ? "Scanning…" : "Run scan now"}
          </button>
        </div>
      </div>

      <SummaryStrip
        summary={data.summary}
        nextRunAt={data.nextRunAt}
        refreshing={data.refreshing}
      />

      {view === "offline" ? (
        <div className="offline-banner">
          <span className="dot" />
          Offline
          <span>· showing the last run from {fmtTimeUtc(data.lastScanAt)}</span>
        </div>
      ) : null}

      <div className="agent-grid">
        <div className="agent-main">
          <section className="agent-section">
            <div className="agent-section-head">
              <h2>The read</h2>
              <span className="n-sub">
                {brief ? `${fmtTimeUtc(brief.createdAt ?? data.lastScanAt)} · ${brief.model}` : "—"}
              </span>
            </div>
            <p className="agent-read">{brief?.content ?? "No brief for this run."}</p>
            {brief ? (
              <>
                <div className="agent-cites">
                  {brief.citations.map((citation) => (
                    <button
                      className="cite"
                      key={citation.id}
                      type="button"
                      onClick={() => openEvidence(citation.id)}
                      title={citation.value ?? citation.label}
                    >
                      {citation.id}
                    </button>
                  ))}
                </div>
                <div className="read-foot">
                  <span className="ok">
                    {brief.citations.length}/{brief.citations.length} claims verified
                  </span>
                  <span>{brief.groundingScore >= 1 ? "100% grounded" : `${Math.round(brief.groundingScore * 100)}% grounded`}</span>
                </div>
              </>
            ) : null}
          </section>

          <section className="agent-section">
            <div className="agent-section-head">
              <h2>Signals</h2>
              <div className="filters">
                {(["all", "act", "watch"] as SignalFilter[]).map((value) => (
                  <button
                    key={value}
                    className={`filter ${filter === value ? "active" : ""}`}
                    type="button"
                    aria-pressed={filter === value}
                    onClick={() => setFilter(value)}
                  >
                    {value === "all" ? "All" : value === "act" ? "Act" : "Watch"}
                    <b>
                      {value === "all"
                        ? signals.length
                        : signals.filter((signal) => signal.stance === value).length}
                    </b>
                  </button>
                ))}
              </div>
            </div>
            <div className="signal-list">
              {visibleSignals.map((signal) => (
                <div className="signal-row" key={signal.id}>
                  <div>
                    <h3>
                      {signal.symbol ?? signal.assetId} · {signal.headline}
                    </h3>
                    <p>
                      implied {fmtPct(signal.metrics.implied as number | null)} · exec{" "}
                      {fmtPct(signal.metrics.execImpact as number | null)} ·{" "}
                      {signal.createdAt ? fmtTimeShort(signal.createdAt) : ""}
                    </p>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Stance stance={signal.stance} variant="inline" />
                    <button
                      className="rc-link"
                      type="button"
                      onClick={() => openEvidence(Object.keys(signal.evidence)[0])}
                    >
                      Evidence
                    </button>
                  </div>
                </div>
              ))}
              {visibleSignals.length === 0 ? (
                <p className="read-text">No signals in this filter.</p>
              ) : null}
            </div>
          </section>

          <section className="agent-section">
            <div className="agent-section-head">
              <h2>Run log</h2>
              <span className="n-sub">
                Next in <b>{data.refreshing ? "scanning" : next !== null ? fmtCountdown(next) : "—"}</b>
              </span>
            </div>
            <div className="run-table">
              <div className="run-line head">
                <span>Time</span>
                <span>Status</span>
                <span>Assets · signals</span>
                <span>Duration</span>
              </div>
              {data.runs.map((run) => (
                <div className="run-line" key={run.id} title={run.error ?? undefined}>
                  <b>{fmtTimeShort(run.startedAt)}</b>
                  <span className={run.status === "ok" ? "ok" : "err"}>
                    {run.status === "ok" ? "ok" : "err"}
                  </span>
                  <span>
                    {run.assetsScanned} / {run.signalsFound}
                  </span>
                  <span className="run-duration">{fmtDuration(run.durationMs)}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="agent-side">
          <section className="agent-section">
            <div className="agent-section-head">
              <h2>Policy</h2>
            </div>
            <div className="policy-row">
              <span>Act residual</span>
              <b>≤ -{data.policy.residualAct.toFixed(1)}%</b>
            </div>
            <div className="policy-row">
              <span>Watch band</span>
              <b>±{data.policy.residualWatch.toFixed(1)}%</b>
            </div>
            <div className="policy-row">
              <span>Min pool</span>
              <b>${(data.policy.minLiquidity / 1_000_000).toFixed(0)}M</b>
            </div>
            <div className="policy-row">
              <span>Max $10k impact</span>
              <b>{data.policy.maxExec.toFixed(2)}%</b>
            </div>
            <div className="policy-row">
              <span>Min confidence</span>
              <b>{data.policy.minConfidence}</b>
            </div>
            <p className="ticket-note" style={{ marginTop: 10 }}>
              Deterministic policy. The model explains the result; it never sets the stance.
            </p>
          </section>

          <section className="agent-section">
            <div className="agent-section-head">
              <h2>Evidence</h2>
              <span className="n-sub">{Object.keys(allEvidence).length} records</span>
            </div>
            <button className="btn btn-outline" type="button" onClick={() => openEvidence()}>
              Open evidence bundle
            </button>
            <p className="ticket-note">
              Every metric carries the endpoint, parameters, fetch time and raw value behind it.
            </p>
          </section>

          <section className="agent-section">
            <div className="agent-section-head">
              <h2>About</h2>
            </div>
            <p className="read-text" style={{ marginTop: 0 }}>
              The scan compares the Solana xStock pool price to the underlying close, adjusts the
              move for the market, and quotes the executable cost before it logs a stance.
            </p>
            <Link className="link" to="/method" style={{ display: "inline-block", marginTop: 8 }}>
              Read the method →
            </Link>
          </section>
        </div>
      </div>

      <EvidenceDialog
        open={evidence.open}
        evidence={allEvidence}
        focusId={evidence.focus}
        onClose={() => setEvidence({ open: false })}
      />
    </main>
  );
}
