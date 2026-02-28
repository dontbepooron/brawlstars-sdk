/**
 * Merge default headers with request-level overrides.
 */
export function mergeHeaders(defaultHeaders: HeadersInit, override?: HeadersInit): Headers {
  const headers = new Headers(defaultHeaders);

  if (!override) {
    return headers;
  }

  const overrideHeaders = new Headers(override);
  overrideHeaders.forEach((value, key) => {
    headers.set(key, value);
  });

  return headers;
}

/**
 * Convert headers to a plain object while redacting authorization secrets.
 */
export function toSafeHeaderObject(headers: Headers): Record<string, string> {
  const entries: Record<string, string> = {};

  headers.forEach((value, key) => {
    const normalizedKey = key.toLowerCase();
    if (normalizedKey === "authorization") {
      entries[key] = "[REDACTED]";
      return;
    }

    entries[key] = value;
  });

  return entries;
}
