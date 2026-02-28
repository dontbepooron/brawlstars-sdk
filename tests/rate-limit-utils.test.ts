import { describe, expect, it } from "vitest";

import {
  extractRetryAfterSeconds,
  isRateLimitExhausted,
  parseRateLimitDelayMs,
  parseRateLimitScope,
  parseRateLimitResetMs,
  parseRetryAfterSeconds,
  parseRetryAfterMs,
} from "../src/utils/rate-limit.js";

describe("rate-limit utils", () => {
  it("parses Retry-After in seconds", () => {
    expect(parseRetryAfterSeconds("1")).toBe(1);
    expect(parseRetryAfterMs("1")).toBe(1000);
  });

  it("parses Retry-After as date", () => {
    const now = Date.now();
    const date = new Date(now + 5000).toUTCString();
    expect(parseRetryAfterSeconds(date, now)).toBeGreaterThanOrEqual(4);
    const parsed = parseRetryAfterMs(date, now);

    expect(parsed).toBeGreaterThanOrEqual(4000);
  });

  it("parses reset headers", () => {
    const now = 2_000;

    expect(parseRateLimitResetMs("3", now)).toBe(3000);
    expect(parseRateLimitResetMs("1710000000", 1_710_000_000_000)).toBeGreaterThanOrEqual(0);
  });

  it("computes max delay from available headers", () => {
    const headers = new Headers({
      "retry-after": "1",
      "x-rate-limit-reset-after": "0.4",
    });

    expect(parseRateLimitDelayMs(headers)).toBe(1000);
  });

  it("detects exhausted remaining budget", () => {
    expect(isRateLimitExhausted(new Headers({ "x-rate-limit-remaining": "0" }))).toBe(true);
    expect(isRateLimitExhausted(new Headers({ "x-ratelimit-remaining": "5" }))).toBe(false);
  });

  it("detects global and route scopes", () => {
    expect(parseRateLimitScope(new Headers({ "ratelimit_scope": "global" }))).toBe("global");
    expect(parseRateLimitScope(new Headers({ "x-ratelimit-scope": "user" }))).toBe("route");
  });

  it("extracts Retry-After from headers regardless of case", () => {
    const headers = new Headers({ "ReTrY-AfTeR": "7" });
    expect(extractRetryAfterSeconds(headers)).toBe(7);
  });
});
