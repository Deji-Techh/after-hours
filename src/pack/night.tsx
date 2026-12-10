import { stanceClass, stanceLabel } from "../lib/format";
import type { Stance as StanceType } from "../lib/types";

export function BrandMark({ className }: { className?: string }) {
  return <span className={`logo ${className ?? ""}`} aria-hidden="true" />;
}

export function Stance({
  stance,
  variant = "table",
}: {
  stance: StanceType;
  variant?: "table" | "inline";
}) {
  const base = variant === "inline" ? "sstance" : "stance";
  return (
    <span className={`${base} ${stanceClass(stance)}`}>
      <span className="dot" />
      {stanceLabel(stance)}
    </span>
  );
}
