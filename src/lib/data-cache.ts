export interface CacheEntry {
  value: string;
  storedAt: number;
  expiresAt: number;
}

export interface FetchCacheOptions {
  cacheKey?: string;
  ttlMs?: number;
  allowStale?: boolean;
  fetchInit?: RequestInit;
  /**
   * Abort the network request after this many milliseconds (default 15 000).
   * Pass 0 to disable. Combined with any `fetchInit.signal`.
   */
  timeoutMs?: number;
}

/** Default request timeout for {@link fetchTextWithCache} / {@link fetchJsonWithCache}. */
export const DEFAULT_FETCH_TIMEOUT_MS = 15_000;

function withTimeout(init: RequestInit | undefined, timeoutMs: number): RequestInit | undefined {
  if (!timeoutMs || timeoutMs <= 0 || typeof AbortSignal === 'undefined' || typeof AbortSignal.timeout !== 'function') {
    return init;
  }
  const timeout = AbortSignal.timeout(timeoutMs);
  const existing = init?.signal;
  if (!existing) return { ...init, signal: timeout };
  if (typeof AbortSignal.any === 'function') return { ...init, signal: AbortSignal.any([existing, timeout]) };
  return init;
}

const CACHE_PREFIX = 'campus-hub:cache:';
const memoryCache = new Map<string, CacheEntry>();

const hashString = (input: string): string => {
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return (hash >>> 0).toString(36);
};

export const buildCacheKey = (label: string, url: string): string =>
  `${CACHE_PREFIX}${label}:${hashString(url)}`;

const readLocalStorage = (key: string): CacheEntry | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry;
    if (!parsed || typeof parsed.value !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
};

const writeLocalStorage = (key: string, entry: CacheEntry): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // ignore quota / storage errors
  }
};

const getCacheEntry = (key: string): CacheEntry | null => {
  const memory = memoryCache.get(key);
  if (memory) return memory;
  const stored = readLocalStorage(key);
  if (stored) {
    memoryCache.set(key, stored);
    return stored;
  }
  return null;
};

const setCacheEntry = (key: string, value: string, ttlMs: number): void => {
  const now = Date.now();
  const entry: CacheEntry = {
    value,
    storedAt: now,
    expiresAt: now + ttlMs,
  };
  memoryCache.set(key, entry);
  writeLocalStorage(key, entry);
};

export const isEntryFresh = (entry: CacheEntry): boolean => entry.expiresAt > Date.now();

/**
 * System-level CORS proxy URL read from the `VITE_CORS_PROXY_URL` environment
 * variable at build time.  When the variable is not set the proxy is simply
 * skipped and requests go directly to the target URL.
 */
const SYSTEM_CORS_PROXY: string | undefined =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_CORS_PROXY_URL as string) || undefined;

const ABSOLUTE_HTTP_URL = /^https?:\/\//i;

function shouldProxyUrl(targetUrl: string): boolean {
  if (!ABSOLUTE_HTTP_URL.test(targetUrl)) return false;

  if (typeof window !== 'undefined') {
    try {
      return new URL(targetUrl).origin !== window.location.origin;
    } catch {
      return false;
    }
  }

  return true;
}

/**
 * Return the currently configured system CORS-proxy URL (if any).
 * Useful for widgets that need to check whether a proxy is available
 * before deciding to fetch or show placeholder data.
 */
export function getCorsProxyUrl(): string | undefined {
  return SYSTEM_CORS_PROXY;
}

/**
 * Build a proxied URL for a target URL.
 *
 * Uses the system CORS proxy (`VITE_CORS_PROXY_URL`) automatically.
 * Returns the target URL unchanged when no proxy is configured.
 */
export function buildProxyUrl(targetUrl: string): string {
  const trimmedTargetUrl = targetUrl.trim();
  if (!trimmedTargetUrl) return targetUrl;

  const proxy = SYSTEM_CORS_PROXY;
  if (!proxy || !shouldProxyUrl(trimmedTargetUrl)) return trimmedTargetUrl;

  // Normalize: strip trailing /, ?, and any partial ?url= the operator may have set
  const base = proxy.replace(/\/?\??(?:url=)?$/i, '');
  return `${base}/?url=${encodeURIComponent(trimmedTargetUrl)}`;
}

/**
 * The provider's name for messages. Widgets print these on public screens, and
 * the rest of an address can hold an API key or a private calendar ID.
 */
function sourceName(url: string): string {
  try {
    const parsed = new URL(url, 'http://localhost');
    const target = SYSTEM_CORS_PROXY && url.startsWith(SYSTEM_CORS_PROXY.replace(/\/?\??(?:url=)?$/i, '')) ? parsed.searchParams.get('url') : null;
    return (target ? new URL(target) : parsed).hostname;
  } catch {
    return 'The source';
  }
}

const inFlight = new Map<string, Promise<string>>();

/** Widgets on one page asking for the same plain GET share a single request. */
function requestText(url: string, fetchInit: RequestInit | undefined, timeoutMs: number): Promise<string> {
  const load = async () => {
    const response = await fetch(url, withTimeout(fetchInit, timeoutMs));
    if (!response.ok) throw new Error(`${sourceName(url)} answered with error ${response.status}`);
    return response.text();
  };
  // Custom methods, headers and signals belong to a single caller.
  if (fetchInit) return load();
  const key = `${timeoutMs}:${url}`;
  const current = inFlight.get(key);
  if (current) return current;
  const work = load().finally(() => inFlight.delete(key));
  inFlight.set(key, work);
  return work;
}

/**
 * Fetch text with a fresh-for-`ttlMs` cache (memory + localStorage).
 *
 * Caching policy is *stale-if-error*, not stale-while-revalidate: a fresh entry
 * is returned without a request; otherwise the network is tried, and only if
 * that fails (or times out) is the expired entry returned, with `stale: true`.
 * Widgets should treat `stale: true` as a failed refresh that still has
 * last-good data to show.
 */
export async function fetchTextWithCache(
  url: string,
  { cacheKey, ttlMs = 60_000, allowStale = true, fetchInit, timeoutMs = DEFAULT_FETCH_TIMEOUT_MS }: FetchCacheOptions = {}
): Promise<{ text: string; fromCache: boolean; stale: boolean }> {
  const key = cacheKey ?? buildCacheKey('text', url);
  const cached = getCacheEntry(key);
  if (cached && isEntryFresh(cached)) {
    return { text: cached.value, fromCache: true, stale: false };
  }

  try {
    const text = await requestText(url, fetchInit, timeoutMs);
    setCacheEntry(key, text, ttlMs);
    return { text, fromCache: false, stale: false };
  } catch (error) {
    if (cached && allowStale) {
      return { text: cached.value, fromCache: true, stale: true };
    }
    throw error;
  }
}

export async function fetchJsonWithCache<T>(
  url: string,
  options: FetchCacheOptions = {}
): Promise<{ data: T; fromCache: boolean; stale: boolean }> {
  const { text, fromCache, stale } = await fetchTextWithCache(url, options);
  return { data: JSON.parse(text) as T, fromCache, stale };
}
