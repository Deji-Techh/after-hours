import { useEffect, useState } from "react";
import type { Session } from "./types";

export function useNow(intervalMs = 1000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

export function sessionTone(state: Session["state"] | undefined): string {
  if (state === "open") return "open";
  if (state === "closed" || state === "weekend") return "closed";
  return "";
}

export function cellClass(hour: number, session: Session | null | undefined, nowHour: number): string {
  if (!session) return "";
  const b = session.boundaries;
  const after = hour >= b.close || hour < b.afterEnd;
  const open = hour >= b.open && hour < b.close;
  const pre = hour >= b.pre && hour < b.open;
  const current = hour === nowHour ? " now" : "";
  if (after) return `after${current}`;
  if (open) return `open${current}`;
  if (pre) return `pre${current}`;
  return current.trim();
}

export function nextOpenMinutes(session: Session | null | undefined, now: Date): number {
  if (!session) return 0;
  return Math.max(0, Math.round((new Date(session.nextOpenUtc).getTime() - now.getTime()) / 60_000));
}
