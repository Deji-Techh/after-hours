import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { Stance } from "../pack/night";
import { useAsset } from "../lib/queries";
import { useScenarioState } from "../lib/scenario";
import { resolveViewState } from "../lib/view";
import {
  fmtPct,
  fmtPrice,
  fmtTimeShort,
  fmtTimeUtc,
  fmtUsd,
} from "../lib/format";
import EvidenceDialog from "../components/app/EvidenceDialog";
import AssetChart from "../components/app/AssetChart";
import TradeTicket from "../components/app/TradeTicket";

export default function Asset() {
  const { id } = useParams();
  const query = useAsset(id);
  const scenario = useScenarioState();
  const [evidence, setEvidence] = useState<{ open: boolean; focus?: string }>({ open: false });

  const data = query.data;
  const view = resolveViewState({
    scenario,
    isLoading: query.isLoading,
    isError: query.isError,
    hasData: Boolean(data),
    isEmpty: false,
  });

  const row = data?.row;
  const brief = data?.brief ?? null;

  const legend = useMemo(
    () => [
      { label: "Token", className: "" },
      { label: "Close", className: "close" },
      { label: "After hours", className: "after" },
    ],
    [],
  );

  if (view === "loading") {
    return (
      <main className="page">
        <div className="detail-top">
          <div>
            <div className="sk" style={{ width: 90 }} />
            <div className="sk" style={{ width: 180, height: 20, marginTop: 10 }} />
            <div className="sk" style={{ width: 120, marginTop: 8 }} />
          </div>
          <div className="sk" style={{ width: 120 }} />
        </div>
        <div className="detail-grid">
          <div className="chart-panel">
            <div className="sk" style={{ width: "40%" }} />
            <div className="sk" style={{ width: "100%", height: 190, marginTop: 12 }} />
          </div>
          <div className="ticket">
            <div className="sk" style={{ width: "50%" }} />
            <div className="sk" style={{ width: "35%", height: 18, marginTop: 10 }} />
            <div className="sk" style={{ width: "100%", marginTop: 12 }} />
          </div>
        </div>
      </main>
    );
  }

  if (!data || !row) {
    return (
      <main className="page">
        <div className="detail-top">
          <Link className="detail-back" to="/">
            ← Radar
          </Link>
        </div>
        <div className="state-box" style={{ marginTop: 18 }}>
          <h2>{view === "error" ? "The asset could not load" : "Asset not in the latest scan"}</h2>
          <p>
            {view === "error"
              ? query.error instanceof Error
                ? query.error.message
                : "The API did not return this asset."
              : "Run a new scan from the Radar, then open the asset again."}
          </p>
          <Link className="btn btn-outline" to="/">
            Back to Radar
          </Link>
        </div>
      </main>
    );
  }

  const openEvidence = (focusId?: string) => setEvidence({ open: true, focus: focusId });

  return (
    <main className="page">
      <div className="detail-top">
        <div>
          <Link className="detail-back" to="/">
            ← Radar
          </Link>
          <div className="detail-title">
            <h1>{row.symbol}</h1>
            <Stance stance={row.stance} variant="inline" />
          </div>
          <div className="detail-meta">
            {row.name} · Solana xStock · {row.mint.slice(0, 4)}…{row.mint.slice(-4)}
          </div>
          <div className="detail-price">
            <b>{fmtPrice(row.price)}</b>
            <span>USDC</span>
            <em className={row.implied !== null && row.implied > 0 ? "pos" : ""}>
              {fmtPct(row.implied)}
            </em>
          </div>
          <div className="sel-close">
            vs close <b>{fmtPrice(row.reference)}</b> · {fmtTimeUtc(row.updatedAt)}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span className="n-sub">
            {data.session.label} · {data.session.nowUtc}
          </span>
          <button className="btn btn-outline" type="button" onClick={() => openEvidence()}>
            Evidence
          </button>
        </div>
      </div>

      {view === "offline" ? (
        <div className="offline-banner">
          <span className="dot" />
          Offline
          <span>· showing the last scan from {fmtTimeUtc(data.row.updatedAt)}</span>
        </div>
      ) : null}

      <div className="stat-grid">
        <div className="stat-cell">
          <span>Last</span>
          <b>{fmtPrice(row.price)}</b>
        </div>
        <div className="stat-cell">
          <span>Implied</span>
          <b className={row.implied !== null && row.implied < 0 ? "down" : row.implied !== null && row.implied > 0 ? "up" : ""}>
            {fmtPct(row.implied)}
          </b>
        </div>
        <div className="stat-cell">
          <span>Residual</span>
          <b className={row.residual !== null && row.residual < 0 ? "down" : row.residual !== null && row.residual > 0 ? "up" : ""}>
            {fmtPct(row.residual)}
          </b>
        </div>
        <div className="stat-cell">
          <span>Confidence</span>
          <b>{row.confidence} / 100</b>
        </div>
      </div>

      <div className="detail-grid">
        <div className="detail-main">
          <div className="chart-panel">
            <div className="chart-head">
              <div>
                <div className="n-label">24h · pool mid</div>
                <div className="n-sub">Close {fmtPrice(row.reference)}</div>
              </div>
              <div className="chart-legend">
                {legend.map((item) => (
                  <span key={item.label} className={item.className}>
                    <i />
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
            <AssetChart
              history={data.history}
              close={row.reference}
              session={data.session}
            />
          </div>

          <section className="detail-section">
            <h2>Fair value</h2>
            <div className="fv-grid">
              <div>
                <span>Last close</span>
                <b>{fmtPrice(row.reference)}</b>
              </div>
              <div>
                <span>Reference</span>
                <b>
                  {row.referenceKind} · {row.referenceSource}
                </b>
              </div>
              <div>
                <span>Beta to SPYx</span>
                <b>{row.beta.toFixed(2)}</b>
              </div>
              <div>
                <span>Tracking error</span>
                <b
                  className={
                    row.trackingError !== null && row.trackingError < 0
                      ? "down"
                      : row.trackingError !== null && row.trackingError > 0
                        ? "up"
                        : ""
                  }
                >
                  {fmtPct(row.trackingError)}
                </b>
              </div>
              <div>
                <span>Liquidity</span>
                <b>{fmtUsd(row.liquidity)}</b>
              </div>
              <div>
                <span>24h volume</span>
                <b>{fmtUsd(row.volume24h)}</b>
              </div>
            </div>
          </section>

          <section className="detail-section">
            <h2>Execution</h2>
            <div className="exec-table">
              <span className="exec-head">Size</span>
              <span className="exec-head">Avg price</span>
              <span className="exec-head">Impact</span>
              <span className="exec-head">Routes</span>
              {data.quotes.map((quote) => (
                <div key={quote.size} style={{ display: "contents" }}>
                  <span className="exec-cell size">
                    ${quote.size >= 1000 ? `${quote.size / 1000}k` : quote.size}
                  </span>
                  <span className="exec-cell price">{fmtPrice(quote.price)}</span>
                  <span className="exec-cell">{fmtPct(quote.impact)}</span>
                  <span className="exec-cell">{quote.routes}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="detail-section">
            <h2>Pool</h2>
            <div className="fv-grid">
              <div>
                <span>Onchain reserve</span>
                <b>{fmtUsd(row.liquidity)}</b>
              </div>
              <div>
                <span>24h volume</span>
                <b>{fmtUsd(row.volume24h)}</b>
              </div>
            </div>
            <div className="actions">
              <button className="link" type="button" onClick={() => openEvidence(`POOL-${row.mint.slice(0, 6)}`)}>
                Open pool evidence →
              </button>
            </div>
          </section>

          <section className="detail-section">
            <h2>Scan history</h2>
            <div className="snapshot-feed">
              {data.snapshots.map((snapshot) => (
                <div className="snapshot-row" key={snapshot.takenAt}>
                  <b>{fmtTimeShort(snapshot.takenAt)}</b>
                  <span>{fmtPrice(snapshot.tokenPrice)}</span>
                  <span className={snapshot.implied !== null && snapshot.implied < 0 ? "down" : ""}>
                    {fmtPct(snapshot.implied)}
                  </span>
                  <span className={snapshot.residual !== null && snapshot.residual < 0 ? "down" : ""}>
                    {fmtPct(snapshot.residual)}
                  </span>
                </div>
              ))}
              {data.snapshots.length === 0 ? <p className="read-text">No prior scans.</p> : null}
            </div>
          </section>
        </div>

        <div className="detail-side">
          <TradeTicket row={row} quotes={data.quotes} />
          <section className="n-panel n-pad">
            <div className="rc-head">
              <span className="rc-label">The read</span>
              <span className="rc-time">{brief?.createdAt ? fmtTimeUtc(brief.createdAt) : "—"}</span>
            </div>
            <p className="read-text">
              {brief?.content ?? "The next scan will write the read for this asset."}
            </p>
            {brief ? (
              <>
                <div className="agent-cites">
                  {brief.citations.map((citation) => (
                    <span className="cite" key={citation.id} title={citation.value ?? citation.label}>
                      {citation.id}
                    </span>
                  ))}
                </div>
                <div className="read-foot">
                  <span className="ok">
                    {brief.citations.length}/{brief.citations.length} claims verified
                  </span>
                  <span>{brief.model}</span>
                </div>
              </>
            ) : null}
            <button className="link" type="button" onClick={() => openEvidence()} style={{ marginTop: 10 }}>
              Open asset evidence →
            </button>
          </section>
        </div>
      </div>

      <EvidenceDialog
        open={evidence.open}
        evidence={row.evidence}
        focusId={evidence.focus}
        onClose={() => setEvidence({ open: false })}
      />
    </main>
  );
}
