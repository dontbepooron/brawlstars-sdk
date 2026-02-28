import type { HttpMethod } from "../types/client.js";

/**
 * Minimal request shape used by cache-key generation.
 */
export interface RequestLike {
  method: HttpMethod | string;
  url: string;
  headers?: Headers | HeadersInit | undefined;
}

const DEFAULT_CACHE_HEADER_WHITELIST: ReadonlyArray<string> = ["accept-language"];

function normalizeHeaderName(name: string): string {
  return name.toLowerCase().trim();
}

/**
 * Build a deterministic cache key from request method, URL and whitelisted headers.
 */
export function createCacheKey(
  request: RequestLike,
  whitelistHeaders: ReadonlyArray<string> = DEFAULT_CACHE_HEADER_WHITELIST,
): string {
  const url = new URL(request.url);
  const method = String(request.method).toUpperCase();
  const query = [...url.searchParams.entries()]
    .sort(([leftKey, leftValue], [rightKey, rightValue]) => {
      if (leftKey === rightKey) {
        return leftValue.localeCompare(rightValue);
      }

      return leftKey.localeCompare(rightKey);
    })
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join("&");

  const allowed = new Set(whitelistHeaders.map((header) => normalizeHeaderName(header)));
  const requestHeaders = new Headers(request.headers ?? {});
  const relevantHeaders = [...requestHeaders.entries()]
    .filter(([name]) => allowed.has(normalizeHeaderName(name)))
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([name, value]) => `${normalizeHeaderName(name)}:${value}`)
    .join("|");

  return `${method}|${url.origin}${url.pathname}|${query}|${relevantHeaders}`;
}
