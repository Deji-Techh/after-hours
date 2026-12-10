import { useEffect, useMemo, useState } from "react";
import { Link, Outlet, useLocation } from "react-router";
import { BrandMark } from "../../pack/night";
import { useRunScan, useTape } from "../../lib/queries";
import { useNow, nextOpenMinutes, sessionTone } from "../../lib/session";
import {
  fmtClock,
  fmtDateUtc,
  fmtIn,
  fmtPct,
  fmtPrice,
  fmtTimeUtc,
  truncateAddress,
} from "../../lib/format";
import { useWallet } from "../../lib/wallet";
import AppFooter from "./AppFooter";

const NAV = [
  { to: "/", label: "Radar", n: "01" },
  { to: "/agent", label: "Agent", n: "02" },
  { to: "/method", label: "Method", n: "03" },
] as const;

function isActive(pathname: string, to: string): boolean {
  if (to === "/") return pathname === "/" || pathname.startsWith("/asset");
  return pathname === to;
}

function crumb(pathname: string): { section: string; page: string } {
  if (pathname.startsWith("/asset/")) return { section: "Radar", page: "Asset" };
  if (pathname === "/agent") return { section: "Agent", page: "Runs" };
  if (pathname === "/method") return { section: "Method", page: "How it works" };
  return { section: "Radar", page: "All assets" };
}

export default function AppShell() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const tape = useTape();
  const scan = useRunScan();
  const wallet = useWallet();
  const now = useNow(1000);

  const session = tape.data?.session;
  const heading = crumb(location.pathname);
  const openIn = nextOpenMinutes(session, now);
  const walletLabel = wallet.address
    ? truncateAddress(wallet.address)
    : wallet.connecting
      ? "Connecting…"
      : "Connect Phantom";

  const tapeItems = useMemo(() => tape.data?.items ?? [], [tape.data?.items]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const walletAction = () => {
    if (wallet.address) void wallet.disconnect();
    else void wallet.connect();
  };

  return (
    <div className="shell">
      <aside className="side">
        <div className="side-top">
          <Link className="brand" to="/" aria-label="Afterhours home">
            <BrandMark />
            <b>afterhours</b>
          </Link>
          <button
            className="menu-btn"
            type="button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((value) => !value)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>

        <nav className="snav" aria-label="Primary">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={isActive(location.pathname, item.to) ? "active" : undefined}
              aria-current={isActive(location.pathname, item.to) ? "page" : undefined}
            >
              <span className="n">{item.n}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="side-block">
          <div className="side-label">Session</div>
          <div className={`side-state ${sessionTone(session?.state)}`}>
            <span className="dot" />
            {session?.label ?? "—"}
          </div>
          <div className="side-clock">{fmtClock(now)}</div>
          <div className="side-date">{fmtDateUtc(now)}</div>
          <div className="side-next">
            Next open <b>{session?.nextOpenLabel ?? "—"}</b>
            <br />
            {session ? `in ${fmtIn(openIn)}` : "waiting on the tape"}
          </div>
        </div>

        <div className="side-bottom">
          <button
            className="wallet"
            type="button"
            onClick={walletAction}
            title={wallet.address ? "Disconnect Phantom" : "Connect Phantom"}
          >
            {walletLabel}
          </button>
          <div className="side-meta">Solana · Mainnet</div>
          <div className="side-meta">Not investment advice</div>
        </div>
      </aside>

      <div className="mobile-panel" hidden={!menuOpen}>
        <div className="mp-head">
          <span>Menu</span>
          <button className="mp-close" type="button" onClick={() => setMenuOpen(false)}>
            Close
          </button>
        </div>
        <nav className="snav" aria-label="Mobile">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={isActive(location.pathname, item.to) ? "active" : undefined}
            >
              <span className="n">{item.n}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="side-block">
          <div className="side-label">Session</div>
          <div className={`side-state ${sessionTone(session?.state)}`}>
            <span className="dot" />
            {session?.label ?? "—"}
          </div>
          <div className="side-clock">{fmtClock(now)}</div>
          <div className="side-date">{fmtDateUtc(now)}</div>
          <div className="side-next">
            Next open <b>{session?.nextOpenLabel ?? "—"}</b>
            <br />
            {session ? `in ${fmtIn(openIn)}` : "waiting on the tape"}
          </div>
        </div>
        <button className="wallet" type="button" onClick={walletAction}>
          {walletLabel}
        </button>
        <div className="side-meta">Solana · Mainnet</div>
        <div className="side-meta">Not investment advice</div>
      </div>

      <div className="main" id="top">
        <header className="top">
          <div className="top-inner">
            <div className="crumb">
              <b>{heading.section}</b>
              <span>/</span>
              {heading.page}
            </div>
            <div className="top-right">
              {scan.isError ? <span className="scan down">Scan failed</span> : null}
              <span className="scan">
                {tape.data?.lastScanAt ? `Last scan ${fmtTimeUtc(tape.data.lastScanAt)}` : "Last scan —"}
              </span>
              <button
                className="btn btn-primary"
                type="button"
                onClick={() => scan.mutate()}
                disabled={scan.isPending}
              >
                {scan.isPending ? "Scanning…" : "Run scan"}
              </button>
            </div>
          </div>
        </header>

        <div className="tape">
          <div className="tape-inner">
            <div className="tape-label">Underlying</div>
            {tapeItems.length === 0 ? (
              <span className="tape-item">—</span>
            ) : (
              tapeItems.map((item, index) => (
                <span
                  key={item.symbol}
                  className={`tape-item ${index >= 2 ? "hide-sm" : ""}`}
                >
                  {item.symbol} <b>{fmtPrice(item.price)}</b>{" "}
                  <em className={item.changePct !== null && item.changePct > 0 ? "up" : ""}>
                    {fmtPct(item.changePct)}
                  </em>
                </span>
              ))
            )}
          </div>
        </div>

        <Outlet />
        <div className="page" style={{ paddingTop: 0 }}>
          <AppFooter />
        </div>
      </div>
    </div>
  );
}
