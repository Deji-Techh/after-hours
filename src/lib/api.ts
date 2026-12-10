import type {
  AgentPayload,
  AssetPayload,
  RadarPayload,
  TapePayload,
} from "./types";

export interface ApiError extends Error {
  status: number;
}

const BASE = import.meta.env.VITE_API_URL ?? "";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body?.error) message = body.error;
    } catch {
      // Keep the status message when the body is not JSON.
    }
    const error = new Error(message) as ApiError;
    error.status = res.status;
    throw error;
  }

  return (await res.json()) as T;
}

export const api = request;

export const fetchRadar = () => request<RadarPayload>("/api/radar");
export const fetchAgent = () => request<AgentPayload>("/api/agent");
export const fetchAsset = (id: string) =>
  request<AssetPayload>(`/api/asset/${encodeURIComponent(id)}`);
export const fetchTape = () => request<TapePayload>("/api/tape");
export const runScan = () => request<AgentPayload>("/api/agent/run", { method: "POST" });
export const requestSwap = (body: {
  mint: string;
  amount: number;
  userPublicKey: string;
}) =>
  request<{ swapTransaction: string }>("/api/swap", {
    method: "POST",
    body: JSON.stringify(body),
  });
