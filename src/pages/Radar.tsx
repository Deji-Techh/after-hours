import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useRadar } from "../lib/queries";
import { useScenarioState } from "../lib/scenario";
import { resolveViewState } from "../lib/view";
import { fmtTimeUtc } from "../lib/format";
import type { EvidenceMap, RadarRow } from "../lib/types";
import SessionStrip from "../components/app/SessionStrip";
import SummaryStrip from "../components/app/SummaryStrip";
import RadarTable from "../components/app/RadarTable";
import ReadColumn from "../components/app/ReadColumn";
import EvidenceDialog from "../components/app/EvidenceDialog";

type Filter = "all" | "act" | "watch" | "down" | "liquid";

export default function Radar() {
  const query = useRadar();
  const scenario = useScenarioState();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [evidence, setEvidence] = useState<{ open: boolean; focus?: string }>({ open: false });

  const data = query.data;
  const rows = data?.rows ?? [];
  const view = resolveViewState({
    scenario,
    isLoading: query.isLoading,
    isError: query.isError,
    hasData: Boolean(data),
    isEmpty: rows.length === 0,
  });

  const counts = data
    ? {
        all: data.universeCount,
        act: rows.filter((row) => row.stance === "act").length,
        watch: rows.filter((row) => row.stance === "watch").length,
        down: rows.filter((row) => row.stance === "stand_down").length,
      }
    : null;

  const filtered = useMemo(() => {
    if (filter === "act") return rows.filter((row) => row.stance === "act");
    if (filter === "watch") return rows.filter((row) => row.stance === "watch");
    if (filter === "down") return rows.filter((row) => row.stance === "stand_down");
    if (filter === "liquid") return rows.filter((row) => row.liquidity >= 1_000_000);
    return rows;
  }, [filter, rows]);

  const selected = filtered.find((row) => row.id === selectedId) ?? filtered[0] ?? null;

  const allEvidence = useMemo(
    () => Object.assign({}, ...rows.map((row) => row.evidence)) as EvidenceMap,
    [rows],
  );

  const tableState =
    view === "loading"
      ? "loading"
      : view === "empty"
        ? "empty"
        : view === "error"
          ? "error"
          : "live";

  const openEvidence = (map: EvidenceMap, focusId?: string) => {
    void map;
    setEvidence({ open: true, focus: focusId });
  };

  const quote = (row: RadarRow) => {
    navigate(`/asset/${encodeURIComponent(row.id)}?size=10000`);
  };

  const filters: Array<{ id: Filter; label: string; count?: number | null }> = [
    { id: "all", label: "All", count: counts?.all },
    { id: "act", label: "Act", count: counts?.act },
    { id: "watch", label: "Watch", count: counts?.watch },
    { id: "down", label: "Stand down", count: counts?.down },
    { id: "liquid", label: "Liquid only" },
  ];

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1>Radar</h1>
          <p className="sub">
            {data
              ? `${data.universeCount} tokenized stocks. ${data.summary.executable} executable under 0.5%. Stances refresh every five minutes.`
              : "Tokenized stocks, compared to the market and quoted before you act."}
          </p>
        </div>
        <div className="filters" role="group" aria-label="Filter assets">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`filter ${filter === item.id ? "active" : ""}`}
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
              {item.count !== undefined ? <b>{item.count ?? "—"}</b> : null}
            </button>
          ))}
        </div>
      </div>

      <SessionStrip session={data?.session ?? null} />
      <SummaryStrip
        summary={data?.summary ?? null}
        nextRunAt={data?.nextRunAt ?? null}
        refreshing={data?.refreshing ?? false}
      />

      {view === "offline" ? (
        <div className="offline-banner">
          <span className="dot" />
          Offline
          <span>· showing the last scan from {fmtTimeUtc(data?.lastScanAt)}</span>
        </div>
      ) : null}

      <div className="desk">
        <RadarTable
          rows={filtered}
          total={counts?.all ?? 0}
          selectedId={selected?.id ?? null}
          onSelect={(row) => setSelectedId(row.id)}
          state={tableState}
          error={query.error instanceof Error ? query.error.message : undefined}
          onRetry={() => void query.refetch()}
          onReset={() => setFilter("all")}
        />
        <ReadColumn
          row={selected}
          brief={data?.brief ?? null}
          runs={data?.runs ?? []}
          nextRunAt={data?.nextRunAt ?? null}
          refreshing={data?.refreshing ?? false}
          allEvidence={allEvidence}
          onEvidence={openEvidence}
          onQuote={quote}
        />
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
