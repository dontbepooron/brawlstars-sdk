import type { RetryOptions } from "../types/client.js";

/**
 * Default retry configuration tuned for read-only API calls.
 */
export const DEFAULT_RETRY_OPTIONS: RetryOptions = {
  maxAttempts: 4,
  baseDelayMs: 100,
  maxDelayMs: 10_000,
  backoffFactor: 2,
  jitter: "full",
  retryableStatusCodes: [429, 500, 502, 503, 504],
};

/**
 * Merge retry options with defaults.
 */
export function resolveRetryOptions(input?: number | Partial<RetryOptions>): RetryOptions {
  if (typeof input === "number") {
    return {
      ...DEFAULT_RETRY_OPTIONS,
      maxAttempts: Math.max(1, Math.floor(input)),
    };
  }

  if (!input) {
    return DEFAULT_RETRY_OPTIONS;
  }

  return {
    maxAttempts: Math.max(1, Math.floor(input.maxAttempts ?? DEFAULT_RETRY_OPTIONS.maxAttempts)),
    baseDelayMs: Math.max(0, Math.floor(input.baseDelayMs ?? DEFAULT_RETRY_OPTIONS.baseDelayMs)),
    maxDelayMs: Math.max(0, Math.floor(input.maxDelayMs ?? DEFAULT_RETRY_OPTIONS.maxDelayMs)),
    backoffFactor: Math.max(1, input.backoffFactor ?? DEFAULT_RETRY_OPTIONS.backoffFactor),
    jitter: input.jitter ?? DEFAULT_RETRY_OPTIONS.jitter,
    retryableStatusCodes:
      input.retryableStatusCodes ?? DEFAULT_RETRY_OPTIONS.retryableStatusCodes,
  };
}

/**
 * Determine whether status code is retryable.
 */
export function isRetryableStatus(statusCode: number, options: RetryOptions): boolean {
  return options.retryableStatusCodes.includes(statusCode);
}

/**
 * Compute exponential backoff delay with optional full jitter.
 */
export function computeRetryDelayMs(
  retryNumber: number,
  options: RetryOptions,
  randomValue: number,
  minimumDelayMs?: number,
): number {
  const exponent = Math.max(0, retryNumber - 1);
  const cappedDelay = Math.min(
    options.baseDelayMs * options.backoffFactor ** exponent,
    options.maxDelayMs,
  );

  const boundedRandom = Math.min(1, Math.max(0, randomValue));
  const delay =
    options.jitter === "full"
      ? Math.round(boundedRandom * cappedDelay)
      : Math.round(cappedDelay);

  if (minimumDelayMs === undefined) {
    return delay;
  }

  return Math.max(delay, minimumDelayMs);
}
