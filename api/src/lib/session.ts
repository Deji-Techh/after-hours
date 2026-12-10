export type SessionState = "open" | "pre" | "after" | "closed" | "weekend";

export interface SessionInfo {
  state: SessionState;
  label: string;
  nowUtc: string;
  nowEt: string;
  marketDate: string;
  nextOpenUtc: string;
  nextOpenLabel: string;
  nextOpenInMinutes: number;
  isWeekend: boolean;
  boundaries: {
    pre: number;
    open: number;
    close: number;
    afterEnd: number;
  };
}

const ET = "America/New_York";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function etParts(now: Date) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: ET,
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const parts = Object.fromEntries(fmt.formatToParts(now).map((p) => [p.type, p.value]));
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour) % 24,
    minute: Number(parts.minute),
    second: Number(parts.second),
    weekday: parts.weekday ?? "",
  };
}

function etOffsetMinutes(date: Date): number {
  const name = new Intl.DateTimeFormat("en-US", {
    timeZone: ET,
    timeZoneName: "shortOffset",
  })
    .formatToParts(date)
    .find((p) => p.type === "timeZoneName")?.value ?? "GMT-5";
  const match = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(name);
  if (!match) return -300;
  const sign = match[1] === "-" ? -1 : 1;
  return sign * (Number(match[2]) * 60 + Number(match[3] ?? 0));
}

function etToUtc(year: number, month: number, day: number, minutes: number): Date {
  const guess = Date.UTC(year, month - 1, day, Math.floor(minutes / 60), minutes % 60);
  const offset = etOffsetMinutes(new Date(guess));
  return new Date(guess - offset * 60_000);
}

function hourOf(date: Date): number {
  return date.getUTCHours() + date.getUTCMinutes() / 60;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function labelFor(state: SessionState): string {
  switch (state) {
    case "open":
      return "Open";
    case "pre":
      return "Pre-market";
    case "after":
      return "After hours";
    case "weekend":
      return "Weekend";
    default:
      return "Closed";
  }
}

function nextOpen(now: Date, parts: ReturnType<typeof etParts>): Date {
  for (let offset = 0; offset < 8; offset += 1) {
    const base = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + offset));
    const weekday = base.getUTCDay();
    if (weekday === 0 || weekday === 6) continue;
    const target = etToUtc(
      base.getUTCFullYear(),
      base.getUTCMonth() + 1,
      base.getUTCDate(),
      9 * 60 + 30,
    );
    if (target.getTime() > now.getTime()) return target;
  }
  return etToUtc(parts.year, parts.month, parts.day + 1, 9 * 60 + 30);
}

export function getSession(now = new Date()): SessionInfo {
  const parts = etParts(now);
  const minutes = parts.hour * 60 + parts.minute;
  const weekdayIndex = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
  const isWeekend = weekdayIndex === 0 || weekdayIndex === 6;

  let state: SessionState;
  if (isWeekend) state = "weekend";
  else if (minutes >= 4 * 60 && minutes < 9 * 60 + 30) state = "pre";
  else if (minutes >= 9 * 60 + 30 && minutes < 16 * 60) state = "open";
  else if (minutes >= 16 * 60 && minutes < 20 * 60) state = "after";
  else state = "closed";

  const open = nextOpen(now, parts);
  const preUtc = etToUtc(parts.year, parts.month, parts.day, 4 * 60);
  const openUtc = etToUtc(parts.year, parts.month, parts.day, 9 * 60 + 30);
  const closeUtc = etToUtc(parts.year, parts.month, parts.day, 16 * 60);
  const afterEndUtc = etToUtc(parts.year, parts.month, parts.day, 20 * 60);

  return {
    state,
    label: labelFor(state),
    nowUtc: `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(now.getUTCSeconds())} UTC`,
    nowEt: `${pad(parts.hour)}:${pad(parts.minute)} ET`,
    marketDate: `${parts.weekday} ${parts.day} ${MONTHS[parts.month - 1]} ${parts.year}`,
    nextOpenUtc: open.toISOString(),
    nextOpenLabel: `${pad(open.getUTCHours())}:${pad(open.getUTCMinutes())} UTC`,
    nextOpenInMinutes: Math.max(0, Math.round((open.getTime() - now.getTime()) / 60_000)),
    isWeekend,
    boundaries: {
      pre: hourOf(preUtc),
      open: hourOf(openUtc),
      close: hourOf(closeUtc),
      afterEnd: hourOf(afterEndUtc),
    },
  };
}
