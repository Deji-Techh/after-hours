import { useMemo, useState } from "react";
import { Stance } from "../../pack/night";
import { fmtPct, fmtPrice } from "../../lib/format";
import type { RadarRow } from "../../lib/types";

type TableState = "live" | "loading" | "empty" | "error";

export default function RadarTable({
  rows,
  total,
  selectedId,
  onSelect,
  state,
  error,
  onRetry,
  onReset,
}: {
  rows: RadarRow[];
  total: number;
  selectedId: string | null;
  onSelect: (row: RadarRow) => void;
  state: TableState;
  error?: string;
  onRetry: () => void;
  onReset: () => void;
}) {
  const [search, setSearch] = useState("");

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return rows;
    return rows.filter(
      (row) =>
        row.symbol.toLowerCase().includes(query) ||
        row.name.toLowerCase().includes(query),
    );
  }, [rows, search]);

  const displayState: TableState =
    state === "live" && visible.length === 0 ? "empty" : state;

  const reset = () => {
    setSearch("");
    onReset();
  };

  return (
    <section className="board" id="board" data-state={displayState} aria-label="xStock radar">
      <div className="btool">
        <div className="btool-title">
          All assets <span>{total}</span>
        </div>
        <div className="search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="text"
            placeholder="Filter ticker"
            aria-label="Filter ticker"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      <div className="thead" role="row">
        <span>Asset</span>
        <span className="r">Last</span>
        <span className="r">Close</span>
        <span className="r">Implied</span>
        <span className="r">Residual</span>
        <span className="r">10K imp</span>
        <span className="r">Stance</span>
      </div>

      <div className="s-live">
        {visible.map((row) => (
          <button
            key={row.id}
            type="button"
            className={`row ${row.stance} ${row.id === selectedId ? "sel" : ""}`}
            onClick={() => onSelect(row)}
            aria-label={`Select ${row.symbol}`}
            aria-pressed={row.id === selectedId}
          >
            <span className="asset">
              <b>{row.symbol}</b>
              <span>{row.name}</span>
            </span>
            <span className="num last">
              <span className="lbl">Last</span>
              {fmtPrice(row.price)}
            </span>
            <span className="num">
              <span className="lbl">Close</span>
              {fmtPrice(row.reference)}
            </span>
            <span className={`num ${row.implied !== null && row.implied < 0 ? "neg" : row.implied !== null && row.implied > 0 ? "pos" : ""}`}>
              <span className="lbl">Implied</span>
              {fmtPct(row.implied)}
            </span>
            <span className={`num ${row.residual !== null && row.residual < 0 ? "neg" : row.residual !== null && row.residual > 0 ? "pos" : ""}`}>
              <span className="lbl">Residual</span>
              {fmtPct(row.residual)}
            </span>
            <span className="num">
              <span className="lbl">10k imp</span>
              {fmtPct(row.execImpact)}
            </span>
            <Stance stance={row.stance} />
          </button>
        ))}
      </div>

      <div className="s-loading">
        {Array.from({ length: 6 }, (_, index) => (
          <div className="sk-row" key={index}>
            <span className="sk" style={{ width: "66%" }} />
            <span className="sk" style={{ width: "44%" }} />
            <span className="sk" style={{ width: "38%" }} />
            <span className="sk" style={{ width: "52%" }} />
          </div>
        ))}
      </div>

      <div className="s-empty">
        <h3>No assets match this filter</h3>
        <p>All {total} xStocks are still being scanned.</p>
        <button type="button" onClick={reset}>
          Clear filters
        </button>
      </div>

      <div className="s-error">
        <span className="dot" />
        <div>
          <b>Scan failed{error ? ` · ${error}` : ""}</b>
          <span>
            The last good snapshot is still on screen.{" "}
            <button type="button" onClick={onRetry}>
              Retry
            </button>
          </span>
        </div>
      </div>
    </section>
  );
}
