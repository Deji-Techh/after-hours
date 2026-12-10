// Verity Glow — sections and components. Compose pages from these.
import { useState, type CSSProperties, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bot,
  Boxes,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Cloud,
  Command,
  CreditCard,
  Database,
  Eye,
  FileText,
  Folder,
  Gauge,
  GitBranch,
  Globe,
  Hexagon,
  Layers,
  Mail,
  Menu,
  MessageSquare,
  PenTool,
  Play,
  Plug,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Table2,
  Users,
  Webhook,
  Workflow,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Reveal, cn } from "./ui";

// ---------------------------------------------------------------------------
// Atoms
// ---------------------------------------------------------------------------

/** The brand mark: a white rounded square with a cyan-cut diamond. */
export function Mark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative grid size-[23px] shrink-0 place-items-center rounded-[6px] bg-snow",
        className,
      )}
    >
      <span className="size-[7px] rotate-45 rounded-[1px] bg-cyan" />
      <span className="absolute top-[4px] right-[4px] size-[3px] rounded-full bg-void/50" />
    </span>
  );
}

/** Mark + lowercase wordmark. */
export function Wordmark({ className, markClass }: { className?: string; markClass?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Mark className={markClass} />
      <span className="text-[18px] leading-none font-semibold tracking-[-0.045em] text-snow">
        veyra
      </span>
    </span>
  );
}

/** Tiny cyan-dot section label. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "flex items-center gap-2 text-[9.5px] font-medium tracking-[0.2em] text-cyan/90 uppercase",
        className,
      )}
    >
      <span aria-hidden className="size-[4px] rounded-[1px] bg-cyan" />
      {children}
    </p>
  );
}

/**
 * Two-tone display heading: first line in snow, second line faded.
 * Pass the line break yourself with `lines`.
 */
export function Heading({
  lines,
  as: Tag = "h2",
  center,
  className,
}: {
  lines: [ReactNode, ReactNode?];
  as?: "h1" | "h2" | "h3";
  center?: boolean;
  className?: string;
}) {
  return (
    <Tag
      className={cn(
        "text-[clamp(1.95rem,3vw,2.68rem)] leading-[1.14] font-normal tracking-[-0.032em] text-snow",
        center && "text-center",
        className,
      )}
    >
      {lines[0]}
      {lines[1] ? (
        <>
          <br />
          <span className="text-fade">{lines[1]}</span>
        </>
      ) : null}
    </Tag>
  );
}

export function Btn({
  children,
  variant = "primary",
  size = "md",
  href = "#",
  icon,
  className,
}: {
  children: ReactNode;
  variant?: "primary" | "outline" | "ghost" | "link";
  size?: "sm" | "md" | "lg";
  href?: string;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      className={cn(
        "group/btn inline-flex items-center justify-center gap-1.5 rounded-[10px] font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-[var(--motion-press)] active:translate-y-px",
        size === "sm" && "h-8 px-3.5 text-[11.5px]",
        size === "md" && "h-9 px-4 text-[12px]",
        size === "lg" && "h-10 px-5 text-[12.5px]",
        variant === "primary" && "bg-snow text-void hover:bg-white",
        variant === "outline" &&
          "border border-rule-2 bg-white/[0.02] text-snow hover:border-white/25 hover:bg-white/[0.05]",
        variant === "ghost" && "bg-white/[0.05] text-snow hover:bg-white/[0.09]",
        variant === "link" && "h-auto px-0 text-snow/75 hover:text-snow",
        className,
      )}
    >
      {children}
      {icon}
    </a>
  );
}

/** Cyan status label used inside product UI. */
export function StatusPill({
  tone = "cyan",
  children,
}: {
  tone?: "cyan" | "green" | "warn" | "muted";
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-1.5 py-[1px] text-[7px] leading-[1.4] font-medium",
        tone === "cyan" && "border-cyan/25 bg-cyan/10 text-cyan-soft",
        tone === "green" && "border-signal/25 bg-signal/10 text-signal",
        tone === "warn" && "border-warn/25 bg-warn/10 text-warn",
        tone === "muted" && "border-white/10 bg-white/[0.03] text-dim",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-1 rounded-full",
          tone === "cyan" && "bg-cyan",
          tone === "green" && "bg-signal",
          tone === "warn" && "bg-warn",
          tone === "muted" && "bg-dim",
        )}
      />
      {children}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Light-bar curtain (the signature glow)
// ---------------------------------------------------------------------------

export type CurtainVariant = "hero" | "card" | "tall" | "panel" | "cascade";

/**
 * The pack's only glow: a masked field of 1px vertical light bars over a
 * cyan haze. Pure CSS gradients — never a filter, never an image.
 * Fill a positioned parent; set --bar-x to move the bright column.
 */
export function Curtain({
  variant = "hero",
  className,
  style,
}: {
  variant?: CurtainVariant;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      aria-hidden
      className={cn("pack-curtain", `pack-curtain--${variant}`, className)}
      style={style}
    >
      <span className="pack-curtain__wash" />
      <span className="pack-curtain__haze" />
      <span className="pack-curtain__shaft" />
      <span className="pack-curtain__beam" />
      <span className="pack-curtain__flare" />
      <span className="pack-curtain__bars pack-curtain__bars--low" />
      <span className="pack-curtain__bars" />
      <span className="pack-curtain__bars pack-curtain__bars--fine" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Nav + hero
// ---------------------------------------------------------------------------

export type NavLink = { label: string; href: string };

export function SiteNav({
  links,
  signIn = "Sign in",
  cta = "Try Veyra free",
  brand,
}: {
  links: NavLink[];
  signIn?: string;
  cta?: string;
  brand?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 w-full bg-void/75 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] w-full max-w-[1240px] items-center justify-between px-[var(--gutter)] md:h-[76px]">
        <a href="#top" aria-label="Veyra home" className="relative z-10">
          {brand ?? <Wordmark />}
        </a>
        <nav aria-label="Primary" className="absolute left-1/2 hidden -translate-x-1/2 lg:block">
          <ul className="flex items-center gap-8">
            {links.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  className="text-[12.5px] text-snow/75 transition-colors duration-150 hover:text-snow"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2.5">
          <a
            href="#pricing"
            className="hidden text-[12.5px] text-snow/75 transition-colors hover:text-snow sm:block"
          >
            {signIn}
          </a>
          <Btn variant="outline" size="md" className="hidden sm:inline-flex">
            {cta}
          </Btn>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="grid size-9 place-items-center rounded-full border border-rule-2 text-snow/80 lg:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>
      <div
        className={cn(
          "grid overflow-hidden border-white/[0.06] transition-[grid-template-rows] duration-[220ms] ease-out motion-reduce:transition-none lg:hidden",
          open ? "grid-rows-[1fr] border-b" : "grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <nav
            aria-label="Mobile"
            className="mx-auto w-full max-w-[1240px] px-[var(--gutter)] py-4"
          >
            <ul className="flex flex-col">
              {links.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between border-b border-white/[0.05] py-3 text-[13px] text-snow/80 last:border-0"
                  >
                    {l.label}
                    <ArrowUpRight className="size-3.5 text-faint" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between">
              <a href="#pricing" className="text-[12.5px] text-dim">
                {signIn}
              </a>
              <Btn variant="outline" size="sm">
                {cta}
              </Btn>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}

export function Announcement({
  tag = "New",
  children,
  href = "#platform",
}: {
  tag?: string;
  children: ReactNode;
  href?: string;
}) {
  return (
    <a
      href={href}
      className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] py-[3px] pr-2.5 pl-[3px] text-[10.5px] text-snow/75 transition-colors hover:border-white/20 hover:text-snow"
    >
      <span className="rounded-full bg-cyan px-1.5 py-[3px] text-[9px] leading-none font-semibold tracking-[0.06em] text-[#04191d] uppercase">
        {tag}
      </span>
      <span>{children}</span>
      <ArrowRight className="size-3 text-faint transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-cyan" />
    </a>
  );
}

export function Hero({
  announcement,
  title,
  lead,
  actions,
}: {
  announcement?: ReactNode;
  title: ReactNode;
  lead: ReactNode;
  actions: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden">
      <div className="pack-top-lines" />
      <div className="relative mx-auto w-full max-w-[1200px] px-[var(--gutter)] pt-12 md:pt-14">
        <div className="mx-auto flex max-w-[820px] flex-col items-center text-center">
          {announcement ? <Reveal>{announcement}</Reveal> : null}
          <Reveal delay={90} className="mt-6">
            <h1 className="text-[clamp(2.5rem,4.5vw,3.75rem)] leading-[1.1] font-normal tracking-[-0.04em] text-snow">
              {title}
            </h1>
          </Reveal>
          <Reveal delay={160} className="mt-5">
            <p className="mx-auto max-w-[388px] text-[14.5px] leading-[1.65] text-dim md:text-[15.5px]">
              {lead}
            </p>
          </Reveal>
          <Reveal delay={230} className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {actions}
          </Reveal>
        </div>
      </div>
      <div className="relative mt-4 h-[clamp(300px,40.5vw,588px)] w-full">
        <Curtain variant="hero" className="absolute inset-0" />
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Logo grid
// ---------------------------------------------------------------------------

export type Brand = { name: string; icon: LucideIcon };

export function LogoGrid({ logos, note }: { logos: Brand[]; note: string }) {
  return (
    <section className="pt-20 md:pt-24">
      <div className="mx-auto w-full max-w-[var(--container)] px-[var(--gutter)]">
        <Reveal>
          <p className="text-center text-[11px] text-faint">{note}</p>
          <div className="mx-auto mt-7 grid max-w-[660px] grid-cols-2 items-center gap-x-8 gap-y-9 sm:grid-cols-4 md:gap-y-12">
            {logos.map((l) => (
              <div
                key={l.name}
                className="flex items-center justify-center gap-2 text-snow/70 transition-colors hover:text-snow"
              >
                <l.icon className="size-[17px] shrink-0" strokeWidth={1.7} />
                <span className="text-[13px] font-medium tracking-[-0.012em]">{l.name}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Section head
// ---------------------------------------------------------------------------

export function SectionHead({
  label,
  lines,
  center,
  aside,
  className,
}: {
  label: ReactNode;
  lines: [ReactNode, ReactNode?];
  center?: boolean;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
        center && "md:flex-col md:items-center",
        className,
      )}
    >
      <Reveal className={cn(center && "text-center")}>
        <Eyebrow className={cn(center && "justify-center")}>{label}</Eyebrow>
        <Heading lines={lines} center={center} className="mt-4" />
      </Reveal>
      {aside ? <Reveal delay={100}>{aside}</Reveal> : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Product UI mocks (small, drawn in HTML)
// ---------------------------------------------------------------------------

function MockShell({
  title,
  meta,
  children,
  className,
}: {
  title: string;
  meta?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "pack-glass w-full max-w-[262px] rounded-[10px] p-2.5 text-left select-none",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[8.5px] font-medium text-snow/85">
          <span aria-hidden className="size-1 rounded-[1px] bg-cyan" />
          {title}
        </span>
        {meta}
      </div>
      {children}
    </div>
  );
}

export function ComposerMock() {
  return (
    <MockShell
      title="Create your agent"
      meta={<span className="text-[7px] text-faint">Step 1 of 3</span>}
    >
      <div className="mt-2 rounded-[6px] border border-white/10 bg-black/35 px-2 py-1.5">
        <p className="text-[9px] text-snow/90">Review incoming leads</p>
        <p className="mt-0.5 text-[6.5px] text-faint">Describe the outcome you want…</p>
      </div>
      <div className="mt-2 flex gap-1">
        {["Score intent", "Draft reply", "Route owner"].map((t) => (
          <span
            key={t}
            className="rounded-full border border-white/10 px-1.5 py-[2px] text-[6.5px] text-dim"
          >
            {t}
          </span>
        ))}
      </div>
      <div className="mt-2.5 flex h-[22px] items-center justify-center gap-1 rounded-[5px] bg-snow text-[7.5px] font-semibold text-void">
        <Sparkles className="size-2" /> Run instance
      </div>
    </MockShell>
  );
}

export function CapabilitiesMock() {
  return (
    <MockShell
      title="Activated capabilities"
      meta={<span className="text-[7px] text-cyan">4 live</span>}
    >
      <ul className="mt-2.5 space-y-[6px]">
        {[
          ["Slack", "Read channels"],
          ["Notion", "Query docs"],
          ["Gmail", "Send & label"],
          ["HubSpot", "Update deals"],
        ].map(([name, action], i) => (
          <li
            key={name}
            className="flex items-center justify-between gap-2 rounded-[4px] border border-white/[0.06] bg-white/[0.02] px-1.5 py-[5px]"
          >
            <span className="flex items-center gap-1.5">
              <span className="grid size-[10px] place-items-center rounded-[2px] border border-cyan/30 bg-cyan/10 text-[5px] text-cyan">
                {i + 1}
              </span>
              <span className="text-[7.5px] text-snow/80">{name}</span>
            </span>
            <span className="flex items-center gap-1 text-[6px] text-dim">
              {action}
              <Check className="size-2 text-cyan" />
            </span>
          </li>
        ))}
      </ul>
    </MockShell>
  );
}

export function RunBoardMock() {
  return (
    <MockShell title="Autopilot" meta={<StatusPill tone="green">All clear</StatusPill>}>
      <div className="mt-2.5 grid grid-cols-3 gap-1">
        {[
          ["Runs today", "1,284"],
          ["Success", "99.9%"],
          ["Queued", "3"],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-[4px] border border-white/[0.06] bg-white/[0.02] p-1.5"
          >
            <p className="text-[5.5px] text-faint">{label}</p>
            <p className="text-[9px] font-medium text-snow">{value}</p>
          </div>
        ))}
      </div>
      <ul className="mt-2 space-y-[5px]">
        {[
          ["Lead routing", "Every 5 min", "Running", "cyan"],
          ["Invoice chase", "Daily 09:00", "Scheduled", "muted"],
          ["Ticket triage", "On event", "Running", "cyan"],
        ].map(([name, when, status, tone]) => (
          <li key={name} className="flex items-center justify-between gap-2 px-0.5">
            <span className="flex items-center gap-1.5">
              <Play className="size-2 text-cyan/70" />
              <span className="text-[7.5px] text-snow/80">{name}</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="text-[6px] text-faint">{when}</span>
              <StatusPill tone={tone as "cyan" | "muted"}>{status}</StatusPill>
            </span>
          </li>
        ))}
      </ul>
    </MockShell>
  );
}

// ---------------------------------------------------------------------------
// Three glowing cards
// ---------------------------------------------------------------------------

export type AgentCard = { title: string; body: string; art: ReactNode; x?: number };

export function GlowCardGrid({ items }: { items: AgentCard[] }) {
  return (
    <div className="mx-auto grid w-full max-w-[430px] gap-3 lg:max-w-none lg:grid-cols-3">
      {items.map((it, i) => (
        <Reveal key={it.title} delay={i * 70} as="article">
          <article className="group relative overflow-hidden rounded-card border border-rule bg-panel transition-colors duration-300 hover:border-rule-2">
            <div className="relative h-[300px] overflow-hidden md:h-[344px]">
              <Curtain
                variant="card"
                className="absolute inset-0"
                style={{ "--bar-x": `${it.x ?? 56}%` } as CSSProperties}
              />
              <div className="absolute inset-x-4 top-8 flex justify-center">
                <div className="transition-transform duration-500 ease-out group-hover:-translate-y-1">
                  {it.art}
                </div>
              </div>
              <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-panel/90 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-panel via-panel/85 to-transparent" />
            </div>
            <div className="relative px-5 pt-1 pb-6 md:px-6 md:pb-7">
              <h3 className="text-[14.5px] font-medium tracking-[-0.018em] text-snow">
                {it.title}
              </h3>
              <p className="mt-2 text-[12px] leading-[1.65] text-dim">{it.body}</p>
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Platform panel (accordion + product console)
// ---------------------------------------------------------------------------

export type PlatformFeature = { icon: LucideIcon; title: string; body: string };

export function PlatformPanel({ items }: { items: PlatformFeature[] }) {
  const [open, setOpen] = useState(0);
  return (
    <Reveal>
      <div className="relative overflow-hidden rounded-card border border-rule bg-[#0c1011]">
        <div className="grid lg:grid-cols-[0.88fr_1.12fr]">
          <div className="relative z-10 px-5 py-4 md:px-8 md:py-6 lg:border-r lg:border-white/[0.05]">
            {items.map((it, i) => {
              const on = open === i;
              return (
                <div key={it.title} className="border-b border-white/[0.055] last:border-0">
                  <button
                    type="button"
                    aria-expanded={on}
                    onClick={() => setOpen(on ? -1 : i)}
                    className="flex w-full items-center gap-3 py-4 text-left"
                  >
                    <span
                      className={cn(
                        "grid size-6 shrink-0 place-items-center rounded-[6px] border transition-colors",
                        on
                          ? "border-cyan/25 bg-cyan/10 text-cyan"
                          : "border-white/[0.07] bg-white/[0.02] text-snow/45",
                      )}
                    >
                      <it.icon className="size-3" strokeWidth={1.8} />
                    </span>
                    <span
                      className={cn(
                        "flex-1 text-[13px] font-medium tracking-[-0.012em] transition-colors",
                        on ? "text-snow" : "text-snow/65",
                      )}
                    >
                      {it.title}
                    </span>
                    <ChevronDown
                      className={cn(
                        "size-3.5 text-faint transition-transform duration-200",
                        on && "rotate-180 text-cyan/70",
                      )}
                    />
                  </button>
                  <div
                    className={cn(
                      "grid transition-[grid-template-rows] duration-[220ms] ease-out motion-reduce:transition-none",
                      on ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="pr-6 pb-5 pl-9 text-[12px] leading-[1.7] text-dim">{it.body}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="relative min-h-[340px] overflow-hidden md:min-h-[400px] lg:min-h-[450px]">
            <Curtain variant="panel" className="absolute inset-0" />
            <div className="relative z-10 px-3 py-4 md:px-5 md:py-5">
              <AgentConsole />
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export function AgentConsole() {
  const rows = [
    ["Lead routing", "MK", "Running", "1,284", "12s ago"],
    ["Invoice chase", "AO", "Done", "842", "4m ago"],
    ["Ticket triage", "JR", "Running", "2,106", "18s ago"],
    ["Deal desk", "SL", "Queued", "318", "1m ago"],
    ["Weekly digest", "MK", "Done", "96", "2h ago"],
    ["Onboarding kit", "AO", "Done", "240", "5h ago"],
    ["Renewal watch", "JR", "Running", "412", "32s ago"],
    ["Support digest", "SL", "Done", "1,930", "1h ago"],
    ["Contract review", "TR", "Queued", "58", "3m ago"],
  ];
  return (
    <div className="pack-glass overflow-hidden rounded-[10px]">
      <div className="flex items-stretch">
        <div className="flex w-7 shrink-0 flex-col items-center gap-2 border-r border-white/[0.06] py-2.5">
          <span className="grid size-4 place-items-center rounded-[3px] bg-cyan/15 text-cyan">
            <Boxes className="size-2.5" />
          </span>
          <span className="size-4 rounded-[3px] bg-white/[0.05]" />
          <span className="size-4 rounded-[3px] bg-white/[0.05]" />
          <span className="size-4 rounded-[3px] bg-white/[0.05]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] px-3 py-2">
            <div className="flex items-center gap-1.5">
              <span className="grid size-4 place-items-center rounded-[3px] border border-white/10 bg-white/[0.04] text-cyan">
                <Bot className="size-2.5" />
              </span>
              <span className="text-[8.5px] font-medium text-snow/90">Growth Ops</span>
              <span className="rounded-[3px] border border-white/[0.07] px-1 text-[6px] text-faint">
                Production
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[6.5px] text-faint">12 members</span>
              <span className="grid size-3.5 place-items-center rounded-full border border-white/10 bg-white/[0.06] text-[5.5px] text-snow/80">
                MK
              </span>
              <span className="grid size-3.5 place-items-center rounded-[3px] border border-cyan/25 bg-cyan/10 text-cyan">
                <Plus className="size-2" />
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] px-3 py-[7px]">
            <div className="flex items-center gap-3">
              {["Overview", "Runs", "Settings"].map((t, i) => (
                <span
                  key={t}
                  className={cn(
                    "text-[7px]",
                    i === 1 ? "border-b border-cyan pb-[3px] font-medium text-snow" : "text-faint",
                  )}
                >
                  {t}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-1">
              <span className="grid h-[18px] w-[78px] place-items-center rounded-[3px] border border-white/[0.07] text-[6px] text-faint">
                <span className="flex items-center gap-1">
                  <Search className="size-2" /> Search runs
                </span>
              </span>
              <span className="grid size-[18px] place-items-center rounded-[3px] border border-white/[0.07] text-dim">
                <SlidersHorizontal className="size-2" />
              </span>
              <span className="flex h-[18px] items-center gap-1 rounded-[3px] bg-snow px-2 text-[6.5px] font-semibold text-void">
                <Play className="size-1.5" /> Run agent
              </span>
            </div>
          </div>
          <div className="px-3 py-2">
            <div className="grid grid-cols-[1.4fr_0.6fr_0.8fr_0.6fr_0.7fr] gap-2 border-b border-white/[0.05] pb-1.5 text-[6px] tracking-[0.04em] text-faint uppercase">
              <span>Agent</span>
              <span>Owner</span>
              <span>Status</span>
              <span className="text-right">Runs</span>
              <span className="text-right">Last</span>
            </div>
            {rows.map(([name, owner, status, runs, last]) => (
              <div
                key={name}
                className="grid grid-cols-[1.4fr_0.6fr_0.8fr_0.6fr_0.7fr] items-center gap-2 border-b border-white/[0.035] py-[5px] text-[7px] last:border-0"
              >
                <span className="flex items-center gap-1.5 truncate text-snow/85">
                  <span className="grid size-3 place-items-center rounded-[2px] bg-cyan/10 text-cyan">
                    <Workflow className="size-1.5" />
                  </span>
                  {name}
                </span>
                <span className="text-dim">{owner}</span>
                <span>
                  <StatusPill
                    tone={status === "Running" ? "cyan" : status === "Done" ? "green" : "muted"}
                  >
                    {status}
                  </StatusPill>
                </span>
                <span className="text-right text-snow/70 tabular-nums">{runs}</span>
                <span className="text-right text-faint">{last}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-white/[0.06] px-3 py-1.5 text-[6px] text-faint">
            <span>6 of 18 agents</span>
            <span className="flex items-center gap-1">
              <span className="grid size-3 place-items-center rounded-[2px] border border-white/[0.08] text-[7px]">
                ‹
              </span>
              <span className="grid size-3 place-items-center rounded-[2px] border border-white/[0.08] bg-white/[0.06] text-[7px] text-snow">
                1
              </span>
              <span className="grid size-3 place-items-center rounded-[2px] border border-white/[0.08] text-[7px]">
                ›
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Steps
// ---------------------------------------------------------------------------

export type Step = { label: string; title: string; body: string };

export function Steps({ steps }: { steps: Step[] }) {
  return (
    <div className="mx-auto grid w-full max-w-[430px] gap-4 lg:max-w-[930px] lg:grid-cols-3 lg:items-start">
      {steps.map((s, i) => (
        <Reveal key={s.label} delay={i * 80}>
          <article
            className={cn(
              "flex min-h-[240px] flex-col rounded-card border border-rule bg-panel p-5 lg:min-h-[350px] lg:p-6",
              i === 1 && "lg:mt-16",
              i === 2 && "lg:min-h-[300px]",
            )}
          >
            <p className="text-[9px] font-medium tracking-[0.16em] text-cyan uppercase">
              {s.label}
            </p>
            <div className="mt-auto pt-12">
              <h3 className="text-[14px] font-medium tracking-[-0.015em] text-snow">{s.title}</h3>
              <p className="mt-2 max-w-[240px] text-[12px] leading-[1.65] text-dim">{s.body}</p>
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Feature grid + tall glow card
// ---------------------------------------------------------------------------

export type Feature = { icon: LucideIcon; title: string; body: string };

export function FeatureGrid({
  features,
  tall,
}: {
  features: Feature[];
  tall: { title: ReactNode; cta: string };
}) {
  return (
    <div className="mx-auto grid w-full max-w-[560px] gap-3 lg:max-w-none lg:grid-cols-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:col-span-2">
        {features.map((f, i) => (
          <Reveal key={f.title} delay={(i % 2) * 60}>
            <article className="flex min-h-[186px] flex-col rounded-card border border-rule bg-panel p-5 transition-colors duration-300 hover:border-rule-2 md:min-h-[215px]">
              <span className="grid size-6 place-items-center rounded-[6px] border border-cyan/15 bg-cyan/[0.06] text-cyan/85">
                <f.icon className="size-3" strokeWidth={1.8} />
              </span>
              <div className="mt-auto pt-10">
                <h3 className="text-[13.5px] font-medium tracking-[-0.015em] text-snow">
                  {f.title}
                </h3>
                <p className="mt-1.5 text-[11.5px] leading-[1.62] text-dim">{f.body}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
      <Reveal delay={140} className="lg:row-span-3">
        <article className="relative flex h-full min-h-[420px] flex-col overflow-hidden rounded-card border border-rule bg-panel">
          <div className="absolute inset-x-0 top-0 h-[74%]">
            <Curtain variant="tall" className="absolute inset-0" />
            <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-panel/80 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-panel via-panel/80 to-transparent" />
          </div>
          <div className="relative z-10 mt-auto px-6 pt-16 pb-7">
            <h3 className="text-[21px] leading-[1.22] tracking-[-0.03em] text-snow">
              {tall.title}
            </h3>
            <Btn className="mt-5 w-full" size="md">
              {tall.cta}
            </Btn>
          </div>
        </article>
      </Reveal>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Comparison
// ---------------------------------------------------------------------------

export function Comparison({
  others,
  ours,
  otherLabel = "Other Tools",
  ourLabel = "Veyra",
}: {
  others: string[];
  ours: string[];
  otherLabel?: string;
  ourLabel?: string;
}) {
  return (
    <Reveal>
      <div className="mx-auto max-w-[900px] overflow-hidden rounded-card border border-rule bg-[#0c1011] px-6 py-7 md:px-10 md:py-9">
        <div className="grid gap-8 md:grid-cols-2 md:gap-0">
          <div className="md:pr-9">
            <p className="text-[13px] font-medium text-snow/70">{otherLabel}</p>
            <ul className="mt-6 space-y-4">
              {others.map((t) => (
                <li
                  key={t}
                  className="flex items-start gap-2.5 text-[11.5px] leading-[1.55] text-dim"
                >
                  <X className="mt-[1px] size-3 shrink-0 text-faint" strokeWidth={2} />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="md:border-l md:border-white/[0.06] md:pl-9">
            <p className="flex items-center gap-2 text-[13px] font-medium text-snow">
              <Mark className="size-[16px] rounded-[4px]" />
              {ourLabel}
            </p>
            <ul className="mt-6 space-y-4">
              {ours.map((t) => (
                <li
                  key={t}
                  className="flex items-start gap-2.5 text-[11.5px] leading-[1.55] text-snow/85"
                >
                  <Check className="mt-[1px] size-3 shrink-0 text-cyan" strokeWidth={2.4} />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

// ---------------------------------------------------------------------------
// Testimonials + stats
// ---------------------------------------------------------------------------

export type Testimonial = {
  brand: string;
  icon: LucideIcon;
  quote: string;
  name: string;
  role: string;
  initials: string;
};

export function Testimonials({ items }: { items: Testimonial[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((t, i) => (
        <Reveal key={t.name} delay={i * 70}>
          <article className="relative flex h-full min-h-[280px] flex-col rounded-card border border-rule bg-panel p-5 md:min-h-[318px] md:p-6">
            <div className="flex items-center gap-2 text-snow/60">
              <t.icon className="size-4" strokeWidth={1.7} />
              <span className="text-[12px] font-medium tracking-[-0.01em]">{t.brand}</span>
            </div>
            <blockquote className="mt-6 text-[13.5px] leading-[1.6] text-snow/85">
              “{t.quote}”
            </blockquote>
            <div className="mt-auto flex items-center gap-2.5 pt-8">
              <span className="grid size-[22px] place-items-center rounded-full border border-white/10 bg-panel-2 text-[7px] font-semibold tracking-[0.04em] text-snow/70">
                {t.initials}
              </span>
              <div>
                <p className="text-[10.5px] font-medium text-snow/85">{t.name}</p>
                <p className="text-[9.5px] text-faint">{t.role}</p>
              </div>
            </div>
            {i === items.length - 1 ? (
              <span
                aria-hidden
                className="absolute top-1/2 -right-1 hidden size-6 -translate-y-1/2 place-items-center rounded-full border border-rule-2 bg-void/80 text-faint md:grid"
              >
                <ArrowRight className="size-3" />
              </span>
            ) : null}
          </article>
        </Reveal>
      ))}
    </div>
  );
}

export function Stats({ items }: { items: { value: string; label: string }[] }) {
  return (
    <Reveal>
      <div className="mx-auto mt-14 grid max-w-[700px] grid-cols-3 divide-x divide-white/[0.07] text-center md:mt-16">
        {items.map((s) => (
          <div key={s.label} className="px-3 md:px-6">
            <p className="text-[clamp(1.55rem,2.25vw,2rem)] leading-none font-medium tracking-[-0.04em] text-snow">
              {s.value}
            </p>
            <p className="mt-2.5 text-[10px] tracking-[0.02em] text-faint">{s.label}</p>
          </div>
        ))}
      </div>
    </Reveal>
  );
}

// ---------------------------------------------------------------------------
// Integrations
// ---------------------------------------------------------------------------

export type Integration = { name: string; icon: LucideIcon };

export function Integrations({
  tools,
  title,
  lead,
  cta,
}: {
  tools: Integration[];
  title: [ReactNode, ReactNode];
  lead: string;
  cta: string;
}) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
      <div>
        <Reveal>
          <Eyebrow>Integrations</Eyebrow>
          <Heading lines={title} className="mt-4" />
          <p className="mt-5 max-w-[330px] text-[12.5px] leading-[1.7] text-dim">{lead}</p>
          <Btn className="mt-6" size="md" icon={<ArrowUpRight className="size-3" />}>
            {cta}
          </Btn>
        </Reveal>
      </div>
      <Reveal delay={120}>
        <div className="mx-auto grid w-full max-w-[456px] grid-cols-5 gap-2 md:gap-2.5 lg:ml-auto">
          {tools.map((t) => (
            <div
              key={t.name}
              title={t.name}
              className="group flex aspect-square items-center justify-center rounded-[12px] border border-rule bg-panel text-dim transition-colors duration-200 hover:border-cyan/25 hover:bg-panel-2 hover:text-snow"
            >
              <t.icon
                className="size-[21px] transition-colors group-hover:text-cyan"
                strokeWidth={1.6}
              />
            </div>
          ))}
        </div>
      </Reveal>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Pricing
// ---------------------------------------------------------------------------

export type Plan = {
  name: string;
  price: number;
  yearly: number;
  blurb: string;
  cta: string;
  features: string[];
  featured?: boolean;
  badge?: string;
};

export function Pricing({ plans, footnote }: { plans: Plan[]; footnote?: ReactNode }) {
  const [yearly, setYearly] = useState(false);
  return (
    <div>
      <Reveal className="flex justify-center">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setYearly(false)}
            className={cn("text-[11.5px] transition-colors", yearly ? "text-faint" : "text-snow")}
          >
            Monthly
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={yearly}
            aria-label="Yearly billing"
            onClick={() => setYearly((v) => !v)}
            className="relative h-[16px] w-[30px] rounded-full border border-white/15 bg-white/[0.06] transition-colors"
          >
            <span
              className={cn(
                "absolute top-1/2 size-[10px] -translate-y-1/2 rounded-full transition-all duration-200",
                yearly ? "left-[16px] bg-cyan" : "left-[3px] bg-dim",
              )}
            />
          </button>
          <button
            type="button"
            onClick={() => setYearly(true)}
            className={cn("text-[11.5px] transition-colors", yearly ? "text-snow" : "text-faint")}
          >
            Yearly
          </button>
          <span className="text-[9px] tracking-[0.1em] text-cyan uppercase">save 20%</span>
        </div>
      </Reveal>
      <div className="mx-auto mt-12 grid w-full max-w-[430px] gap-3 lg:max-w-none lg:grid-cols-3">
        {plans.map((p, i) => (
          <Reveal key={p.name} delay={i * 70}>
            <article
              className={cn(
                "relative flex h-full min-h-[430px] flex-col rounded-card border bg-panel p-5 md:min-h-[480px] md:p-6",
                p.featured ? "pack-plan-glow border-cyan/25" : "border-rule",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[14px] font-medium text-snow">{p.name}</h3>
                {p.badge ? (
                  <span className="rounded-full border border-cyan/30 bg-cyan/[0.08] px-2 py-[3px] text-[7.5px] font-semibold tracking-[0.12em] text-cyan uppercase">
                    {p.badge}
                  </span>
                ) : null}
              </div>
              <div className="mt-4 flex items-end gap-1.5">
                <span className="text-[38px] leading-none font-normal tracking-[-0.045em] text-snow">
                  ${yearly ? p.yearly : p.price}
                </span>
                <span className="pb-1 text-[10.5px] text-faint">/month</span>
              </div>
              <p className="mt-3 min-h-[34px] text-[11px] leading-[1.55] text-dim">{p.blurb}</p>
              <Btn variant={p.featured ? "primary" : "outline"} className="mt-4 w-full" size="md">
                {p.cta}
              </Btn>
              <ul className="mt-7 space-y-3 border-t border-white/[0.06] pt-6">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[11px] text-snow/80">
                    <Check className="mt-[1px] size-3 shrink-0 text-cyan" strokeWidth={2.2} />
                    {f}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        ))}
      </div>
      {footnote ? <div className="mt-14">{footnote}</div> : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// FAQ
// ---------------------------------------------------------------------------

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {items.map((it, i) => {
        const on = open === i;
        return (
          <Reveal key={it.q} delay={(i % 2) * 60}>
            <div
              className={cn(
                "rounded-[10px] border bg-[#0d1011] px-4 transition-colors md:px-5",
                on ? "border-rule-2" : "border-rule",
              )}
            >
              <button
                type="button"
                aria-expanded={on}
                onClick={() => setOpen(on ? null : i)}
                className="flex min-h-[78px] w-full items-center justify-between gap-4 text-left"
              >
                <span className="text-[12px] text-snow/85">{it.q}</span>
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full border transition-colors",
                    on ? "border-cyan/30 bg-cyan/10 text-cyan" : "border-white/[0.08] text-faint",
                  )}
                >
                  <Plus
                    className={cn("size-2.5 transition-transform duration-200", on && "rotate-45")}
                  />
                </span>
              </button>
              <div
                className={cn(
                  "grid transition-[grid-template-rows] duration-[220ms] ease-out motion-reduce:transition-none",
                  on ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                )}
              >
                <p className="overflow-hidden text-[11.5px] leading-[1.7] text-dim">
                  <span className="block pr-6 pb-5">{it.a}</span>
                </p>
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// CTA + footer
// ---------------------------------------------------------------------------

export function CtaPanel({
  title,
  lead,
  cta,
}: {
  title: [ReactNode, ReactNode];
  lead: string;
  cta: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-panel border border-rule bg-[#0b0e0f]">
      <Curtain
        variant="cascade"
        className="absolute inset-x-0 bottom-0 h-[48%] w-full md:inset-y-0 md:right-[2%] md:left-auto md:h-auto md:w-[72%]"
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[64%] bg-[linear-gradient(to_bottom,#0b0e0f_0%,#0b0e0f_72%,rgba(11,14,15,0.65)_86%,transparent_100%)] md:hidden" />
      <div className="relative z-10 flex min-h-[450px] max-w-[560px] flex-col justify-center px-6 py-12 md:min-h-[405px] md:px-10 md:py-16">
        <Reveal>
          <h2 className="text-[clamp(1.75rem,3vw,2.6rem)] leading-[1.16] font-normal tracking-[-0.035em] text-snow">
            {title[0]}
            <br />
            <span className="text-fade">{title[1]}</span>
          </h2>
          <p className="mt-5 max-w-[330px] text-[12px] leading-[1.7] text-dim">{lead}</p>
          <Btn className="mt-7" size="md">
            {cta}
          </Btn>
        </Reveal>
      </div>
    </div>
  );
}

export function Footer({
  columns,
  tagline,
  note,
}: {
  columns: { title: string; links: string[] }[];
  tagline: string;
  note: string;
}) {
  return (
    <footer className="pack-footer-glow mt-[var(--section-y)] border-t border-white/[0.06]">
      <div className="mx-auto w-full max-w-[var(--container)] px-[var(--gutter)] py-14 md:py-20">
        <div className="grid gap-10 md:grid-cols-[1.45fr_1fr_1fr_0.8fr]">
          <div>
            <Wordmark />
            <p className="mt-4 max-w-[235px] text-[11.5px] leading-[1.7] text-dim">{tagline}</p>
          </div>
          {columns.map((c) => (
            <div key={c.title}>
              <p className="text-[11px] text-snow/55">{c.title}</p>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l}>
                    <a
                      href="#top"
                      className="text-[11.5px] text-snow/70 transition-colors hover:text-snow"
                    >
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-16 text-[10px] text-faint">{note}</p>
      </div>
    </footer>
  );
}

// ---------------------------------------------------------------------------
// Marketing utilities
// ---------------------------------------------------------------------------

/** A compact centered "used by" strip of neutral wordmarks. */
export function BrandStrip({ logos }: { logos: Brand[] }) {
  return (
    <div>
      <p className="text-center text-[10.5px] text-faint">Used by 5,000+ teams worldwide</p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
        {logos.map((l) => (
          <span key={l.name} className="flex items-center gap-1.5 text-snow/45">
            <l.icon className="size-3.5" strokeWidth={1.7} />
            <span className="text-[12px] font-medium tracking-[-0.01em]">{l.name}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Handy icon export for example pages composing their own small lists. */
export const PackIcons = {
  ArrowRight,
  BarChart3,
  Bot,
  Boxes,
  Calendar,
  CheckCircle2,
  Cloud,
  Command,
  CreditCard,
  Database,
  Eye,
  FileText,
  Folder,
  Gauge,
  GitBranch,
  Globe,
  Hexagon,
  Layers,
  Mail,
  MessageSquare,
  PenTool,
  Plug,
  Search,
  ShieldCheck,
  Sparkles,
  Table2,
  Users,
  Webhook,
  Workflow,
  Zap,
};
