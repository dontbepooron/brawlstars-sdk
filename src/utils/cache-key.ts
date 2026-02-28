import type { HttpMethod } from "../types/client.js";

/**
 * Minimal request shape used by cache-key generation.
 */
export interface RequestLike {
  method: HttpMethod | string;
  url: string;
  headers?: Headers | HeadersInit | undefined;
  body?: unknown;
}

/**
 * Default request headers included in cache-key generation.
 * Volatile headers (authorization, date, request-id, tracing) are excluded by default.
 */
export const DEFAULT_CACHE_HEADER_WHITELIST: ReadonlyArray<string> = ["accept-language"];

function normalizeHeaderName(name: string): string {
  return name.toLowerCase().trim();
}

function serializeBodyValue(value: unknown, seen: Set<unknown>): string {
  if (value === null) {
    return "null";
  }

  const valueType = typeof value;
  if (valueType === "string") {
    return JSON.stringify(value);
  }
  if (valueType === "number" || valueType === "boolean") {
    return String(value);
  }
  if (valueType === "undefined") {
    return "undefined";
  }
  if (valueType === "bigint") {
    return `${String(value)}n`;
  }
  if (value instanceof Date) {
    return `date:${value.toISOString()}`;
  }
  if (value instanceof URLSearchParams) {
    const sorted = [...value.entries()]
      .sort(([leftKey, leftValue], [rightKey, rightValue]) => {
        if (leftKey === rightKey) {
          return leftValue.localeCompare(rightValue);
        }

        return leftKey.localeCompare(rightKey);
      })
      .map(([key, entryValue]) => `${encodeURIComponent(key)}=${encodeURIComponent(entryValue)}`)
      .join("&");
    return `params:${sorted}`;
  }
  if (value instanceof ArrayBuffer) {
    return `buffer:${Array.from(new Uint8Array(value)).join(".")}`;
  }
  if (ArrayBuffer.isView(value)) {
    const view = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
    return `view:${Array.from(view).join(".")}`;
  }

  if (Array.isArray(value)) {
    if (seen.has(value)) {
      return "[circular]";
    }
    seen.add(value);
    const serialized = `[${value.map((entry) => serializeBodyValue(entry, seen)).join(",")}]`;
    seen.delete(value);
    return serialized;
  }

  if (typeof value === "object") {
    if (seen.has(value)) {
      return "{circular}";
    }
    seen.add(value);
    const record = value as Record<string, unknown>;
    const serialized = `{${Object.keys(record)
      .sort((left, right) => left.localeCompare(right))
      .map((key) => `${JSON.stringify(key)}:${serializeBodyValue(record[key], seen)}`)
      .join(",")}}`;
    seen.delete(value);
    return serialized;
  }

  return JSON.stringify(String(value));
}

function hashString(input: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }

  return (hash >>> 0).toString(16).padStart(8, "0");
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

  const serializedBody =
    request.body === undefined ? "" : serializeBodyValue(request.body, new Set<unknown>());
  const bodyHash = hashString(serializedBody);

  return `${method}|${url.pathname}|${query}|${bodyHash}|${relevantHeaders}`;
}
