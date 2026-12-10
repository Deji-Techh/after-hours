import { APP_USER_AGENT } from "./env";

export interface Fetched<T> {
  data: T;
  fetchedAt: string;
}

export async function fetchJson<T>(
  url: string,
  init: RequestInit = {},
  timeoutMs = 18_000,
): Promise<Fetched<T>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        accept: "application/json",
        "user-agent": APP_USER_AGENT,
        ...(init.headers ?? {}),
      },
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`${res.status} ${res.statusText} ${body}`.slice(0, 400));
    }
    return {
      data: (await res.json()) as T,
      fetchedAt: new Date().toISOString(),
    };
  } finally {
    clearTimeout(timer);
  }
}

const cache = new Map<string, { expires: number; value: unknown }>();
const inflight = new Map<string, Promise<unknown>>();

export async function cached<T>(
  key: string,
  ttlMs: number,
  load: () => Promise<T>,
): Promise<T> {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value as T;

  const pending = inflight.get(key);
  if (pending) return pending as Promise<T>;

  const promise = load()
    .then((value) => {
      cache.set(key, { expires: Date.now() + ttlMs, value });
      return value;
    })
    .finally(() => inflight.delete(key));

  inflight.set(key, promise);
  return promise;
}

export function cacheAgeMs(key: string): number | null {
  const hit = cache.get(key);
  if (!hit) return null;
  return Date.now() - (hit.expires - 0);
}
