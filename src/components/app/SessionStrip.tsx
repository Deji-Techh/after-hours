import { fmtClock, fmtHour } from "../../lib/format";
import { cellClass, useNow } from "../../lib/session";
import type { Session } from "../../lib/types";

export default function SessionStrip({ session }: { session: Session | null }) {
  const now = useNow(1000);
  const currentHour = now.getUTCHours();
  const cells = Array.from({ length: 24 }, (_, hour) => (
    <span key={hour} className={`cell ${cellClass(hour, session, currentHour)}`} />
  ));

  return (
    <section className="sessions" aria-label="Market session">
      <div className="slabel">Session</div>
      <div className="sbar">
        {session ? (
          <div className="sstate">
            {session.label} · {fmtClock(now)} · next open {session.nextOpenLabel}
          </div>
        ) : null}
        <div className="cells">{cells}</div>
        <div className="ticks">
          <span>00</span>
          <span>06</span>
          <span>12</span>
          <span>18</span>
          <span>24</span>
        </div>
      </div>
      <div className="legend">
        {session ? (
          <>
            <span>Pre {fmtHour(session.boundaries.pre)}</span>
            <span>Open {fmtHour(session.boundaries.open)}</span>
            <span>After {fmtHour(session.boundaries.close)}</span>
          </>
        ) : null}
      </div>
    </section>
  );
}
