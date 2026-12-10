import { useEffect, useRef } from "react";
import { fmtTimeUtc } from "../../lib/format";
import type { EvidenceMap } from "../../lib/types";

export default function EvidenceDialog({
  open,
  evidence,
  focusId,
  onClose,
}: {
  open: boolean;
  evidence: EvidenceMap;
  focusId?: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const entries = Object.entries(evidence).sort(([a], [b]) => a.localeCompare(b));

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="evidence-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      <div className="dialog-head">
        <div>
          <div className="n-label" id="evidence-title">
            Evidence
          </div>
          <div className="n-sub">
            Every number links to the endpoint, parameters and fetch time behind it.
          </div>
        </div>
        <button className="btn btn-outline btn-sm" type="button" onClick={onClose}>
          Close
        </button>
      </div>
      <div className="dialog-body">
        {entries.length === 0 ? (
          <p className="read-text">No evidence attached to this view yet.</p>
        ) : (
          entries.map(([id, entry]) => {
            const focus =
              Boolean(focusId) && (id === focusId || id.startsWith(`${focusId}`));
            return (
              <div key={id} className={`evidence-item ${focus ? "focus" : ""}`}>
                <div className="evidence-key">
                  <span>{id}</span>
                  <span className="evidence-source">{entry.source}</span>
                </div>
                <div className="evidence-meta">
                  <span>{entry.endpoint}</span>
                  <span>{fmtTimeUtc(entry.fetchedAt)}</span>
                </div>
                <div className="evidence-meta">
                  {Object.entries(entry.params).map(([key, value]) => (
                    <span key={key}>
                      {key}={String(value)}
                    </span>
                  ))}
                </div>
                <div className="evidence-raw">{entry.raw}</div>
              </div>
            );
          })
        )}
      </div>
    </dialog>
  );
}
