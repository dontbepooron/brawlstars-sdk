/**
 * Scope of a rate-limit signal.
 */
export type RateLimitScope = "global" | "route";

const RETRY_AFTER_HEADERS = ["retry-after"];
const RESET_AFTER_HEADERS = [
  "x-ratelimit-reset-after",
  "x-rate-limit-reset-after",
  "ratelimit-reset-after",
];
const RESET_HEADERS = [
  "x-ratelimit-reset",
  "x-rate-limit-reset",
  "ratelimit-reset",
];
const REMAINING_HEADERS = [
  "x-ratelimit-remaining",
  "x-rate-limit-remaining",
  "ratelimit-remaining",
];
const SCOPE_HEADERS = [
  "x-ratelimit-scope",
  "x-rate-limit-scope",
  "ratelimit-scope",
];

function normalizeHeaderName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/gu, "");
}

function getHeaderValue(headers: Headers, candidates: ReadonlyArray<string>): string | null {
  for (const candidate of candidates) {
    const value = headers.get(candidate);
    if (value !== null) {
      return value;
    }
  }

  const candidateNames = new Set(candidates.map((candidate) => normalizeHeaderName(candidate)));
  for (const [name, value] of headers.entries()) {
    if (candidateNames.has(normalizeHeaderName(name))) {
      return value;
    }
  }

  return null;
}

/**
 * Parse `Retry-After` into seconds, supporting numeric and HTTP-date formats.
 */
export function parseRetryAfterSeconds(
  retryAfterHeader: string | null | undefined,
  nowMs: number = Date.now(),
): number | null {
  if (!retryAfterHeader) {
    return null;
  }

  const normalized = retryAfterHeader.trim();
  if (normalized.length === 0) {
    return null;
  }

  const numericSeconds = Number(normalized);
  if (Number.isFinite(numericSeconds)) {
    return Math.max(0, Math.ceil(numericSeconds));
  }

  const dateValue = Date.parse(normalized);
  if (Number.isNaN(dateValue)) {
    return null;
  }

  return Math.max(0, Math.ceil((dateValue - nowMs) / 1000));
}

/**
 * Parse a `Retry-After` header value to milliseconds.
 */
export function parseRetryAfterMs(
  retryAfterHeader: string | null | undefined,
  nowMs: number = Date.now(),
): number | undefined {
  const retryAfterSeconds = parseRetryAfterSeconds(retryAfterHeader, nowMs);
  if (retryAfterSeconds === null) {
    return undefined;
  }

  return retryAfterSeconds * 1000;
}

/**
 * Parse reset-header variants into delay in milliseconds.
 */
export function parseRateLimitResetMs(
  resetHeader: string | null | undefined,
  nowMs: number = Date.now(),
): number | undefined {
  if (!resetHeader) {
    return undefined;
  }

  const numeric = Number(resetHeader.trim());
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
  const retryAfterMs = parseRetryAfterMs(getHeaderValue(headers, RETRY_AFTER_HEADERS), nowMs);
  const resetAfterMs = parseRateLimitResetMs(getHeaderValue(headers, RESET_AFTER_HEADERS), nowMs);
  const resetMs = parseRateLimitResetMs(getHeaderValue(headers, RESET_HEADERS), nowMs);

  const values = [retryAfterMs, resetAfterMs, resetMs].filter(
    (value): value is number => value !== undefined,
  );

  if (values.length === 0) {
    return undefined;
  }

  return Math.max(...values);
}

/**
 * Extract `Retry-After` in seconds from response headers.
 */
export function extractRetryAfterSeconds(
  headers: Headers,
  nowMs: number = Date.now(),
): number | null {
  return parseRetryAfterSeconds(getHeaderValue(headers, RETRY_AFTER_HEADERS), nowMs);
}

/**
 * Detect whether rate-limit budget has been exhausted for the current window.
 */
export function isRateLimitExhausted(headers: Headers): boolean {
  const remaining = getHeaderValue(headers, REMAINING_HEADERS);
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
  const scope = getHeaderValue(headers, SCOPE_HEADERS)?.toLowerCase() ?? "";
  if (scope.includes("global")) {
    return "global";
  }

  return "route";
}
