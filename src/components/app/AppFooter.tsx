import { useLocation, useNavigate } from "react-router";
import { useScenarioState } from "../../lib/scenario";

const OPTIONS = ["live", "loading", "empty", "error", "offline"] as const;

export default function AppFooter() {
  const scenario = useScenarioState();
  const navigate = useNavigate();
  const location = useLocation();
  const value = scenario ?? "live";

  const handleChange = (next: string) => {
    navigate(
      {
        pathname: location.pathname,
        search: next === "live" ? "" : `?caide_state=${next}`,
      },
      { replace: true },
    );
  };

  return (
    <footer className="footer">
      <div>
        Data: CoinGecko RWA + Onchain · Pools: GeckoTerminal · Reference: CNBC / Nasdaq · Quotes:
        Jupiter
      </div>
      <div className="footer-right">
        <span>
          Not investment advice ·{" "}
          <a
            href="https://www.coingecko.com/en/api"
            target="_blank"
            rel="noreferrer"
          >
            CoinGecko attribution
          </a>
        </span>
        {import.meta.env.DEV ? (
          <label className="preview">
            Preview
            <select
              aria-label="Preview state"
              value={value}
              onChange={(event) => handleChange(event.target.value)}
            >
              {OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option === "live" ? "Live" : option[0].toUpperCase() + option.slice(1)}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
    </footer>
  );
}
