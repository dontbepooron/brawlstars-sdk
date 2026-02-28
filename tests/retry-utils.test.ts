import { describe, expect, it } from "vitest";

import {
  DEFAULT_RETRY_OPTIONS,
  computeRetryDelayMs,
  isRetryableStatus,
  resolveRetryOptions,
} from "../src/utils/retry.js";

describe("retry utils", () => {
  it("resolves numeric retry overrides", () => {
    const resolved = resolveRetryOptions(2);

    expect(resolved.maxAttempts).toBe(2);
    expect(resolved.jitter).toBe("full");
  });

  it("resolves object retry overrides", () => {
    const resolved = resolveRetryOptions({
      maxAttempts: 3,
      baseDelayMs: 10,
      maxDelayMs: 20,
      backoffFactor: 3,
      jitter: "none",
      retryableStatusCodes: [429],
    });

    expect(resolved).toEqual({
      maxAttempts: 3,
      baseDelayMs: 10,
      maxDelayMs: 20,
      backoffFactor: 3,
      jitter: "none",
      retryableStatusCodes: [429],
    });
  });

  it("computes full jitter delays", () => {
    const options = {
      ...DEFAULT_RETRY_OPTIONS,
      baseDelayMs: 100,
      backoffFactor: 2,
      maxDelayMs: 1000,
      jitter: "full" as const,
    };

    expect(computeRetryDelayMs(1, options, 0.5)).toBe(50);
    expect(computeRetryDelayMs(2, options, 1)).toBe(200);
    expect(computeRetryDelayMs(3, options, 0, 120)).toBe(120);
  });

  it("computes deterministic delays when jitter is disabled", () => {
    const options = {
      ...DEFAULT_RETRY_OPTIONS,
      baseDelayMs: 100,
      backoffFactor: 2,
      maxDelayMs: 1000,
      jitter: "none" as const,
    };

    expect(computeRetryDelayMs(1, options, 0.1)).toBe(100);
    expect(computeRetryDelayMs(2, options, 0.1)).toBe(200);
  });

  it("checks retryable status codes", () => {
    expect(isRetryableStatus(429, DEFAULT_RETRY_OPTIONS)).toBe(true);
    expect(isRetryableStatus(404, DEFAULT_RETRY_OPTIONS)).toBe(false);
  });
});
