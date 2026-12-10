export default function Method() {
  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1>Method</h1>
          <p className="sub">
            The numbers, the sources and the limits behind every stance on the Radar.
          </p>
        </div>
      </div>

      <div className="method-layout">
        <nav className="method-nav" aria-label="Method sections">
          <a href="#what">What it does</a>
          <a href="#numbers">The numbers</a>
          <a href="#session">Sessions</a>
          <a href="#data">Data sources</a>
          <a href="#grounding">Grounding</a>
          <a href="#limits">Limits</a>
          <a href="#attribution">Attribution</a>
        </nav>

        <div className="method-content">
          <section className="method-section" id="what">
            <h2>What it does</h2>
            <p>
              Afterhours is a night desk for tokenized US stocks on Solana. Tokenized stocks trade
              24/7, but the underlying market does not. The agent compares the token pool price to
              the last official close, adjusts the move for the market, and quotes what it actually
              costs to trade before it logs a stance.
            </p>
            <p>
              It runs every five minutes. The policy engine decides <code>act</code>,{" "}
              <code>watch</code> or <code>stand_down</code>. The written read only explains that
              decision. It never changes the stance.
            </p>
          </section>

          <section className="method-section" id="numbers">
            <h2>The numbers</h2>
            <h3>Implied move</h3>
            <div className="formula">implied = token_price / last_close - 1</div>
            <p>
              What the token market is pricing against the most recent official close. During the
              session, this includes the day&apos;s move; after the close, it is the overnight gap.
            </p>
            <h3>Market-adjusted residual</h3>
            <div className="formula">
              residual = implied - beta × SPYx_implied
            </div>
            <p>
              Beta is estimated from 30 days of daily returns against SPYx and clamped between 0.2
              and 3.0. The residual separates a market-wide selloff from a token-specific
              dislocation. A positive residual is relative strength; a negative residual is relative
              weakness.
            </p>
            <h3>Executable price</h3>
            <div className="formula">
              avg_price = amount_usd / token_out
              {"\n"}impact = jupiter_price_impact
            </div>
            <p>
              Every size is quoted separately. The $1k, $10k and $50k quotes can differ because
              Jupiter routes through different pools; the table always shows the actual impact, not
              a depth estimate.
            </p>
            <h3>Confidence</h3>
            <div className="formula">
              confidence = 100 - liquidity, reference, impact, volume penalties
            </div>
            <p>
              The score falls when the pool is thin, the reference is missing, the quote is
              expensive or the pool has traded little. It is a data-quality score, not a forecast.
            </p>
            <h3>Stance</h3>
            <div className="formula">
              act: residual ≤ -2.0% and pool ≥ $1M and $10k impact ≤ 0.30% and confidence ≥ 65
              {"\n"}watch: |residual| ≥ 1.0%, or a missing act condition
              {"\n"}stand down: everything else
            </div>
          </section>

          <section className="method-section" id="session">
            <h2>Sessions</h2>
            <p>
              The session strip follows the New York market, converted to UTC: pre-market from
              09:00, the regular session from 14:30, the close at 21:00, then after-hours until
              01:00. Weekend and overnight states are labelled separately. The token itself trades
              around the clock.
            </p>
          </section>

          <section className="method-section" id="data">
            <h2>Data sources</h2>
            <div className="source-grid">
              <div className="source-item">
                <b>CoinGecko</b>
                <span>
                  xStocks universe: /coins/markets?category=xstocks-ecosystem
                  <br />
                  Solana mint + metadata: /coins/&#123;id&#125;
                  <br />
                  Beta history: /coins/&#123;id&#125;/market_chart?days=30
                  <br />
                  Pools: /onchain/networks/solana/tokens/&#123;mint&#125;/pools
                </span>
              </div>
              <div className="source-item">
                <b>Reference</b>
                <span>
                  CNBC quote API for live, pre-market and close; Nasdaq quote and historical as the
                  fallback. The source and fetch time are stored with every snapshot.
                </span>
              </div>
              <div className="source-item">
                <b>Jupiter</b>
                <span>
                  /swap/v1/quote for executable prices; /swap/v1/swap for the transaction the user
                  signs in Phantom. Afterhours never holds funds.
                </span>
              </div>
              <div className="source-item">
                <b>Solana</b>
                <span>
                  SPL mints resolved from CoinGecko; Phantom connects the wallet; the swap is signed
                  by the user on Solana mainnet.
                </span>
              </div>
            </div>
          </section>

          <section className="method-section" id="grounding">
            <h2>Grounding</h2>
            <p>
              Every displayed number stores its source, endpoint, parameters, fetch time and raw
              value in an evidence record. The read cites those records by id. In this build the
              read is generated deterministically by the policy engine, so every claim traces to a
              stored value.
            </p>
            <p>
              An LLM narrator is optional. It receives only the evidence bundle and can never change
              the stance; if it is unavailable, the deterministic read is shown.
            </p>
          </section>

          <section className="method-section" id="limits">
            <h2>Limits</h2>
            <ul>
              <li>
                Reference prices come from public quote endpoints (CNBC, Nasdaq). If the source is
                stale or rate-limited, confidence drops and the row can stand down.
              </li>
              <li>
                A thin pool can lag a fast market. The executable quote, not the pool mid, is the
                number used for the cost of acting.
              </li>
              <li>
                Beta is a 30-day estimate. The residual is a model, not a guarantee of fair value.
              </li>
              <li>
                Signed swaps are capped at $10k in this demo. Quotes above that are visible but not
                signable.
              </li>
              <li>Not investment advice. You sign every transaction in your own wallet.</li>
            </ul>
          </section>

          <section className="method-section" id="attribution">
            <h2>Attribution</h2>
            <p>
              Market and onchain data from{" "}
              <a href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer">
                CoinGecko API
              </a>
              , including the RWA dataset and the Solana onchain endpoints. Pool data is also
              available through GeckoTerminal. Reference prices from CNBC and Nasdaq. Swap routing
              from Jupiter. Attribution follows the{" "}
              <a
                href="https://brand.coingecko.com/resources/attribution-guide"
                target="_blank"
                rel="noreferrer"
              >
                CoinGecko attribution guide
              </a>
              .
            </p>
            <p>
              Built for the Long Tail: AI Agents with CoinGecko Data hackathon. Afterhours is a
              research and monitoring tool; it does not provide investment advice or custody.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
