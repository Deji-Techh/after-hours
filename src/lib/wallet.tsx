import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { VersionedTransaction } from "@solana/web3.js";

interface PhantomPublicKey {
  toString(): string;
}

interface PhantomProvider {
  isPhantom?: boolean;
  publicKey?: PhantomPublicKey;
  connect(options?: { onlyIfTrusted?: boolean }): Promise<{ publicKey: PhantomPublicKey }>;
  disconnect(): Promise<void>;
  on?(event: string, handler: (...args: unknown[]) => void): void;
  off?(event: string, handler: (...args: unknown[]) => void): void;
  signAndSendTransaction(tx: VersionedTransaction): Promise<{ signature: string }>;
}

interface WalletContextValue {
  address: string | null;
  connecting: boolean;
  error: string | null;
  isInstalled: boolean;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  signAndSendTransaction: (tx: VersionedTransaction) => Promise<string>;
}

const WalletContext = createContext<WalletContextValue | null>(null);

function getProvider(): PhantomProvider | null {
  if (typeof window === "undefined") return null;
  const phantom = (window as unknown as { phantom?: { solana?: PhantomProvider } }).phantom;
  const provider = phantom?.solana;
  return provider?.isPhantom ? provider : null;
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const providerRef = useRef<PhantomProvider | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const provider = getProvider();
    if (!provider) return;
    providerRef.current = provider;
    setIsInstalled(true);

    const onAccount = (key: unknown) => {
      if (key && typeof (key as PhantomPublicKey).toString === "function") {
        setAddress((key as PhantomPublicKey).toString());
      } else {
        setAddress(null);
      }
    };
    const onDisconnect = () => setAddress(null);

    provider.on?.("accountChanged", onAccount);
    provider.on?.("disconnect", onDisconnect);

    provider
      .connect({ onlyIfTrusted: true })
      .then((result) => setAddress(result.publicKey.toString()))
      .catch(() => undefined);

    return () => {
      provider.off?.("accountChanged", onAccount);
      provider.off?.("disconnect", onDisconnect);
    };
  }, []);

  const connect = useCallback(async () => {
    const provider = providerRef.current ?? getProvider();
    if (!provider) {
      setError("Phantom is not installed. Install it from phantom.app.");
      return;
    }
    providerRef.current = provider;
    setConnecting(true);
    setError(null);
    try {
      const result = await provider.connect();
      setAddress(result.publicKey.toString());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Phantom connection failed.");
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    const provider = providerRef.current;
    if (!provider) return;
    try {
      await provider.disconnect();
    } catch {
      // The wallet may already be disconnected.
    }
    setAddress(null);
  }, []);

  const signAndSendTransaction = useCallback(
    async (tx: VersionedTransaction) => {
      const provider = providerRef.current;
      if (!provider || !address) throw new Error("Connect Phantom before signing.");
      const result = await provider.signAndSendTransaction(tx);
      return result.signature;
    },
    [address],
  );

  const value = useMemo<WalletContextValue>(
    () => ({
      address,
      connecting,
      error,
      isInstalled,
      connect,
      disconnect,
      signAndSendTransaction,
    }),
    [address, connecting, error, isInstalled, connect, disconnect, signAndSendTransaction],
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet(): WalletContextValue {
  const context = useContext(WalletContext);
  if (!context) throw new Error("useWallet must be used inside WalletProvider");
  return context;
}
