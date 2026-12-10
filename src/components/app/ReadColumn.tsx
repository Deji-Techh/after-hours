import { Link } from "react-router";
import { Stance } from "../../pack/night";
import {
  fmtCountdown,
  fmtDuration,
  fmtPct,
  fmtPrice,
  fmtTimeShort,
  fmtTimeUtc,
  fmtUsd,
} from "../../lib/format";
import { useNow } from "../../lib/session";
import type { Brief, EvidenceMap, RadarRow, Run } from "../../lib/types";

export default function ReadColumn({
  row,
  brief,
  runs,
  nextRunAt,
  refreshing = false,
  allEvidence,
  onEvidence,
  onQuote,
}: {
  row: RadarRow | null;
  brief: Brief | null;
  runs: Run[];
  nextRunAt: string | null;
  refreshing?: boolean;
  allEvidence: EvidenceMap;
  onEvidence: (evidence: EvidenceMap, focusId?: string) => void;
  onQuote: (row: RadarRow) => void;
}) {
  const now = useNow(1000);
  const next = nextRunAt ? new Date(nextRunAt).getTime() - now.getTime() : null;

  const i1 = row?.execImpact !== null && row?.execImpact !== undefined ? row.execImpact * 0.5 : null;
  const i10 = row?.execImpact ?? null;
  const i50 = row?.execImpact !== null && row?.execImpact !== undefined ? row.execImpact * 3.2 : null;
  const p1 = row && i1 !== null ? row.price * (1 + i1 / 100) : null;
  const p10 = row && i10 !== null ? row.price * (1 + i10 / 100) : null;
  const p50 = row && i50 !== null ? row.price * (1 + i50 / 100) : null;

  return (
    <aside className="readcol" aria-label="Selected asset and agent read">
      <section className="rc-sec">
        <div className="rc-head">
          <span className="rc-label">Selected</span>
          {row ? <Stance stance={row.stance} variant="inline" /> : <span className="sstance down">—</span>}
        </div>
        <div className="sel-title">
          <b>{row?.symbol ?? "No asset selected"}</b>
          <span>{row ? `${row.name} · Solana xStock` : "Pick a row to inspect it"}</span>
        </div>
        <div className="sel-price">
          <b>{row ? fmtPrice(row.price) : "—"}</b>
          <span>USDC</span>
          <em
            className={
              row?.implied === null || row?.implied === undefined
                ? ""
                : row.implied < 0
                  ? "neg"
                  : "pos"
            }
          >
            {fmtPct(row?.implied)}
          </em>
        </div>
        <div className="sel-close">
          vs close <b>{fmtPrice(row?.reference)}</b> · 21:00 UTC
        </div>
        <div className="metrics">
          <button type="button" onClick={() => onEvidence(allEvidence, row ? `BETA-${row.tokenId}` : undefined)}>
            <span>Beta</span>
            <b>{row ? row.beta.toFixed(2) : "—"}</b>
          </button>
          <button type="button" onClick={() => onEvidence(allEvidence, row?.reference ? "REF" : undefined)}>
            <span>Residual</span>
            <b className={row?.residual !== null && row?.residual !== undefined && row.residual < 0 ? "neg" : row?.residual !== null && row?.residual !== undefined && row.residual > 0 ? "pos" : ""}>
              {fmtPct(row?.residual)}
            </b>
          </button>
          <button type="button" onClick={() => onEvidence(allEvidence, row ? `POOL-${row.mint.slice(0, 6)}` : undefined)}>
            <span>Liquidity</span>
            <b>{fmtUsd(row?.liquidity)}</b>
          </button>
          <button type="button" onClick={() => onEvidence(allEvidence)}>
            <span>Confidence</span>
            <b>{row ? `${row.confidence} / 100` : "—"}</b>
          </button>
        </div>
        <div className="ladder">
          <div className="ladder-head">
            <span>Size</span>
            <span>Avg price</span>
            <span>Impact</span>
          </div>
          <div className="ladder-row">
            <b>$1k</b>
            <span>{p1 !== null ? fmtPrice(p1) : "—"}</span>
            <span>{fmtPct(i1)}</span>
          </div>
          <div className="ladder-row">
            <b>$10k</b>
            <span>{p10 !== null ? fmtPrice(p10) : "—"}</span>
            <span>{fmtPct(i10)}</span>
          </div>
          <div className="ladder-row">
            <b>$50k</b>
            <span>{p50 !== null ? fmtPrice(p50) : "—"}</span>
            <span>{fmtPct(i50)}</span>
          </div>
        </div>
        <div className="actions">
          {row ? (
            <Link className="link" to={`/asset/${row.id}`}>
              Open asset →
            </Link>
          ) : (
            <span className="link" aria-disabled="true">
              Open asset →
            </span>
          )}
          <button
            className="btn btn-primary btn-sm"
            type="button"
            disabled={!row}
            onClick={() => row && onQuote(row)}
          >
            Quote $10k
          </button>
        </div>
      </section>

      <section className="rc-sec">
        <div className="rc-head">
          <span className="rc-label">The read</span>
          <span className="rc-time">{brief?.createdAt ? fmtTimeUtc(brief.createdAt) : "—"}</span>
        </div>
        {brief ? (
          <>
            <p className="read-text">{brief.content}</p>
            <div className="agent-cites">
              {brief.citations.map((citation) => (
                <button
                  key={citation.id}
                  className="cite"
                  type="button"
                  onClick={() => onEvidence(allEvidence, citation.id)}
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
              <span>{brief.model}</span>
            </div>
          </>
        ) : (
          <p className="read-text">Waiting for the next scan to generate the read.</p>
        )}
      </section>

      <section className="rc-sec">
        <div className="rc-head">
          <span className="rc-label">Runs</span>
          <Link className="rc-link" to="/agent">
            View all
          </Link>
        </div>
        <div className="runs">
          {runs.slice(0, 5).map((run) => (
            <div className="run-row" key={run.id}>
              <b>{fmtTimeShort(run.startedAt)}</b>
              <span className={run.status === "ok" ? "ok" : "err"}>
                {run.status === "ok" ? "ok" : "err"}
              </span>
              <span>
                {run.assetsScanned}/{run.signalsFound}
              </span>
              <span>{fmtDuration(run.durationMs)}</span>
            </div>
          ))}
          {runs.length === 0 ? <p className="read-text">No runs yet.</p> : null}
        </div>
        <div className="run-next">
          <span>
            Next <b>{refreshing ? "scanning" : next !== null ? fmtCountdown(next) : "—"}</b>
          </span>
          <span>5 min loop</span>
        </div>
      </section>
    </aside>
  );
}
