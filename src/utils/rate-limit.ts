/**
 * Scope of a rate-limit signal.
 */
export type RateLimitScope = "global" | "route";

/**
 * Parse a `Retry-After` header value to milliseconds.
 */
export function parseRetryAfterMs(
  retryAfterHeader: string | null,
  nowMs: number = Date.now(),
): number | undefined {
  if (!retryAfterHeader) {
    return undefined;
  }

  const secondsValue = Number(retryAfterHeader);
  if (Number.isFinite(secondsValue)) {
    return Math.max(0, Math.round(secondsValue * 1000));
  }

  const dateValue = Date.parse(retryAfterHeader);
  if (Number.isNaN(dateValue)) {
    return undefined;
  }

  return Math.max(0, dateValue - nowMs);
}

/**
 * Parse reset-header variants into delay in milliseconds.
 */
export function parseRateLimitResetMs(
  resetHeader: string | null,
  nowMs: number = Date.now(),
): number | undefined {
  if (!resetHeader) {
    return undefined;
  }

  const numeric = Number(resetHeader);
  if (!Number.isFinite(numeric)) {
    return undefined;
  }

  if (numeric > 1_000_000_000_000) {
    return Math.max(0, Math.round(numeric - nowMs));
  }

  if (numeric > 1_000_000_000) {
    return Math.max(0, Math.round((numeric * 1000) - nowMs));
  }

  return Math.max(0, Math.round(numeric * 1000));
}

/**
 * Compute best-effort throttling delay from known rate-limit headers.
 */
export function parseRateLimitDelayMs(
  headers: Headers,
  nowMs: number = Date.now(),
): number | undefined {
  const retryAfterMs = parseRetryAfterMs(headers.get("retry-after"), nowMs);
  const resetAfterMs = parseRateLimitResetMs(headers.get("x-ratelimit-reset-after"), nowMs);
  const resetMs = parseRateLimitResetMs(headers.get("x-ratelimit-reset"), nowMs);

  const values = [retryAfterMs, resetAfterMs, resetMs].filter(
    (value): value is number => value !== undefined,
  );

  if (values.length === 0) {
    return undefined;
  }

  return Math.max(...values);
}

/**
 * Detect whether rate-limit budget has been exhausted for the current window.
 */
export function isRateLimitExhausted(headers: Headers): boolean {
  const remaining = headers.get("x-ratelimit-remaining");
  if (remaining === null) {
    return false;
  }

  const numeric = Number(remaining);
  if (!Number.isFinite(numeric)) {
    return false;
  }

  return numeric <= 0;
}

/**
 * Parse server-specific scope hints for rate-limits.
 */
export function parseRateLimitScope(headers: Headers): RateLimitScope {
  const scope =
    headers.get("x-ratelimit-scope")?.toLowerCase()
    ?? headers.get("ratelimit-scope")?.toLowerCase()
    ?? "";

  if (scope.includes("global")) {
    return "global";
  }

  return "route";
}
