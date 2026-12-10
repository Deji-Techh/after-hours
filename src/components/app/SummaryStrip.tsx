import { fmtCountdown } from "../../lib/format";
import { useNow } from "../../lib/session";
import type { Summary } from "../../lib/types";

export default function SummaryStrip({
  summary,
  nextRunAt,
  refreshing = false,
}: {
  summary: Summary | null;
  nextRunAt: string | null;
  refreshing?: boolean;
}) {
  const now = useNow(1000);
  const next = nextRunAt ? new Date(nextRunAt).getTime() - now.getTime() : null;

  return (
    <div className="summary" aria-label="Scan summary">
      <div className="sum">
        <span>Scanned</span>
        <b>{summary?.scanned ?? "—"}</b>
      </div>
      <div className="sum">
        <span>Executable</span>
        <b>{summary?.executable ?? "—"}</b>
      </div>
      <div className="sum">
        <span>Signals</span>
        <b className="amber">{summary?.signals ?? "—"}</b>
      </div>
      <div className="sum">
        <span>Next run</span>
        <b className="faintv">{refreshing ? "scanning" : next !== null ? fmtCountdown(next) : "—"}</b>
      </div>
    </div>
  );
}
