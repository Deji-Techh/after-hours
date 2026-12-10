import { useMutation } from "@tanstack/react-query";
import { VersionedTransaction } from "@solana/web3.js";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { requestSwap } from "../../lib/api";
import { fmtPct, fmtPrice, truncateAddress } from "../../lib/format";
import type { Quote, RadarRow } from "../../lib/types";
import { useWallet } from "../../lib/wallet";

const SIZES = [1_000, 10_000, 50_000] as const;
const SIGN_CAP = 10_000;

export default function TradeTicket({ row, quotes }: { row: RadarRow; quotes: Quote[] }) {
  const [searchParams] = useSearchParams();
  const initial = Number(searchParams.get("size"));
  const [size, setSize] = useState<number>(
    initial === 1_000 || initial === 50_000 || initial === 10_000 ? initial : 10_000,
  );
  const wallet = useWallet();
  const quote = quotes.find((item) => item.size === size) ?? quotes[0] ?? null;

  const swap = useMutation({
    mutationFn: async () => {
      if (!wallet.address) throw new Error("Connect Phantom first.");
      if (size > SIGN_CAP) throw new Error("The demo caps signed swaps at $10k.");
      const { swapTransaction } = await requestSwap({
        mint: row.mint,
        amount: size,
        userPublicKey: wallet.address,
      });
      const bytes = Uint8Array.from(atob(swapTransaction), (char) => char.charCodeAt(0));
      const transaction = VersionedTransaction.deserialize(bytes);
      return wallet.signAndSendTransaction(transaction);
    },
  });

  const displayPrice = quote?.price ?? row.price;
  const error = swap.error instanceof Error ? swap.error.message : wallet.error;

  return (
    <section className="ticket" aria-label="Trade ticket">
      <div className="ticket-head">
        <span className="n-label">Ticket</span>
        <span className="n-sub">{row.symbol} / USDC</span>
      </div>
      <div className="ticket-price">
        <b>{fmtPrice(displayPrice)}</b>
        <span>USDC</span>
        <em className={row.implied !== null && row.implied > 0 ? "pos" : ""}>
          {fmtPct(row.implied)}
        </em>
      </div>

      <div className="size-row" role="group" aria-label="Trade size">
        {SIZES.map((value) => (
          <button
            key={value}
            type="button"
            className={`size-btn ${size === value ? "active" : ""}`}
            onClick={() => setSize(value)}
          >
            ${value >= 1000 ? `${value / 1000}k` : value}
          </button>
        ))}
      </div>

      <div className="quote-row">
        <span>Avg price</span>
        <b>{fmtPrice(quote?.price)}</b>
      </div>
      <div className="quote-row">
        <span>Impact</span>
        <b>{fmtPct(quote?.impact)}</b>
      </div>
      <div className="quote-row">
        <span>Routes</span>
        <b>{quote ? quote.routes : "—"}</b>
      </div>

      <div className="wallet-line">
        <span>Wallet</span>
        <b>{wallet.address ? truncateAddress(wallet.address) : "Not connected"}</b>
      </div>

      <div className="ticket-actions">
        {wallet.address ? (
          <>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => swap.mutate()}
              disabled={swap.isPending || size > SIGN_CAP}
            >
              {swap.isPending ? "Signing…" : size > SIGN_CAP ? "Quote only above $10k" : "Sign swap"}
            </button>
            <button
              className="btn btn-outline"
              type="button"
              onClick={() => void wallet.disconnect()}
            >
              Disconnect
            </button>
          </>
        ) : (
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => void wallet.connect()}
            disabled={wallet.connecting}
          >
            {wallet.connecting ? "Connecting…" : "Connect Phantom"}
          </button>
        )}
      </div>

      {!wallet.address && !wallet.isInstalled ? (
        <p className="ticket-note">
          Phantom not detected. Install it from phantom.app, then reload.
        </p>
      ) : null}

      {error ? (
        <p className="ticket-status err" role="status">
          {error}
        </p>
      ) : null}

      {swap.isSuccess ? (
        <p className="ticket-status ok" role="status">
          Signed and sent.{" "}
          <a
            href={`https://solscan.io/tx/${swap.data}`}
            target="_blank"
            rel="noreferrer"
            style={{ textDecoration: "underline" }}
          >
            View on Solscan
          </a>
        </p>
      ) : null}

      <p className="ticket-note">
        Live Jupiter quote. You sign in Phantom; Afterhours never holds funds. Signed swaps are
        capped at $10k for the demo.
      </p>
    </section>
  );
}
