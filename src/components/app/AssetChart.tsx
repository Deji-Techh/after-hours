import { useMemo } from "react";
import type { Session } from "../../lib/types";

function chartTime(ms: number): string {
  return new Date(ms).toLocaleTimeString("en-GB", {
    timeZone: "UTC",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AssetChart({
  history,
  close,
  session,
}: {
  history: [number, number][];
  close: number | null;
  session: Session;
}) {
  const chart = useMemo(() => {
    if (history.length < 2) return null;

    const width = 640;
    const height = 220;
    const padX = 8;
    const padY = 12;
    const prices = history.map((point) => point[1]);
    const values = close ? [...prices, close] : prices;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || Math.max(max * 0.01, 1);
    const yMin = min - span * 0.08;
    const yMax = max + span * 0.08;
    const first = history[0][0];
    const last = history[history.length - 1][0];

    const x = (time: number) =>
      padX + ((time - first) / (last - first || 1)) * (width - padX * 2);
    const y = (price: number) =>
      height - padY - ((price - yMin) / (yMax - yMin)) * (height - padY * 2);

    const line = history
      .map(([time, price]) => `${x(time).toFixed(1)},${y(price).toFixed(1)}`)
      .join(" L ");
    const area = `M${x(first).toFixed(1)},${height - padY} L${line} L${x(last).toFixed(1)},${height - padY} Z`;

    let after: { x: number; width: number } | null = null;
    if (session.state === "after" || session.state === "closed" || session.state === "weekend") {
      const date = new Date(last);
      const boundary = Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate(),
        Math.floor(session.boundaries.close),
        Math.round((session.boundaries.close % 1) * 60),
      );
      if (boundary > first && boundary < last) {
        const start = x(boundary);
        after = { x: start, width: width - padX - start };
      }
    }

    return {
      width,
      height,
      path: `M${line}`,
      area,
      closeY: close ? y(close) : null,
      after,
      lastX: x(last),
      lastY: y(prices[prices.length - 1]),
      first,
      last,
      min,
      max,
    };
  }, [history, close, session]);

  if (!chart) {
    return (
      <div className="chart">
        <div className="state-box" style={{ margin: "10px 0" }}>
          <h2>No price history yet</h2>
          <p>The next scan will start the 24-hour series.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="chart">
        <svg
          viewBox={`0 0 ${chart.width} ${chart.height}`}
          preserveAspectRatio="none"
          role="img"
          aria-label="24 hour token price against the last close"
        >
          {chart.after ? (
            <rect
              x={chart.after.x}
              y={0}
              width={chart.after.width}
              height={chart.height}
              fill="rgba(223,164,92,0.05)"
            />
          ) : null}
          {[0.25, 0.5, 0.75].map((ratio) => (
            <line
              key={ratio}
              x1={0}
              x2={chart.width}
              y1={chart.height * ratio}
              y2={chart.height * ratio}
              stroke="rgba(237,231,221,0.05)"
              strokeWidth="1"
            />
          ))}
          {chart.closeY !== null ? (
            <line
              x1={0}
              x2={chart.width}
              y1={chart.closeY}
              y2={chart.closeY}
              stroke="var(--muted)"
              strokeOpacity="0.55"
              strokeDasharray="3 4"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ) : null}
          <path d={chart.area} fill="rgba(111,182,194,0.06)" />
          <path
            d={chart.path}
            fill="none"
            stroke="var(--teal)"
            strokeWidth="1.6"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
          <circle cx={chart.lastX} cy={chart.lastY} r="2.6" fill="var(--teal)" />
        </svg>
      </div>
      <div className="chart-axis">
        <span>{chartTime(chart.first)} UTC</span>
        <span>
          {chart.min.toFixed(2)} – {chart.max.toFixed(2)}
        </span>
        <span>{chartTime(chart.last)} UTC</span>
      </div>
    </>
  );
}
