import { describe, expect, it } from "vitest";

import { createCacheKey, DEFAULT_CACHE_HEADER_WHITELIST } from "../src/utils/cache-key.js";

describe("createCacheKey", () => {
  it("ignores volatile headers by default", () => {
    const first = createCacheKey({
      method: "GET",
      url: "https://api.brawlstars.com/v1/players/%232ABC?after=2&limit=1",
      headers: {
        "x-request-id": "abc",
        date: "yesterday",
        traceparent: "trace-a",
        "user-agent": "agent-a",
      },
    });

    const second = createCacheKey({
      method: "GET",
      url: "https://api.brawlstars.com/v1/players/%232ABC?limit=1&after=2",
      headers: {
        "x-request-id": "def",
        date: "today",
        traceparent: "trace-b",
        "user-agent": "agent-b",
      },
    });

    expect(first).toBe(second);
  });

  it("normalizes header casing for whitelisted headers", () => {
    const first = createCacheKey(
      {
        method: "GET",
        url: "https://api.brawlstars.com/v1/players/%232ABC",
        headers: {
          "Accept-Language": "en-US",
        },
      },
      ["accept-language"],
    );
    const second = createCacheKey(
      {
        method: "GET",
        url: "https://api.brawlstars.com/v1/players/%232ABC",
        headers: {
          "accept-language": "en-US",
        },
      },
      ["accept-language"],
    );

    expect(first).toBe(second);
  });

  it("includes whitelisted headers only", () => {
    const first = createCacheKey(
      {
        method: "GET",
        url: "https://api.brawlstars.com/v1/players/%232ABC",
        headers: {
          "accept-language": "en-US",
        },
      },
      ["accept-language"],
    );

    const second = createCacheKey(
      {
        method: "GET",
        url: "https://api.brawlstars.com/v1/players/%232ABC",
        headers: {
          "accept-language": "fr-FR",
        },
      },
      ["accept-language"],
    );

    expect(first).not.toBe(second);
  });

  it("uses request path and sorted query, regardless of host", () => {
    const first = createCacheKey({
      method: "GET",
      url: "https://api.brawlstars.com/v1/players/%232ABC?after=2&limit=1",
    });
    const second = createCacheKey({
      method: "GET",
      url: "https://proxy.example.test/v1/players/%232ABC?limit=1&after=2",
    });

    expect(first).toBe(second);
  });

  it("includes request body for non-idempotent requests", () => {
    const first = createCacheKey({
      method: "POST",
      url: "https://api.brawlstars.com/v1/custom",
      body: { a: 1, b: 2 },
    });
    const second = createCacheKey({
      method: "POST",
      url: "https://api.brawlstars.com/v1/custom",
      body: { b: 2, a: 1 },
    });
    const third = createCacheKey({
      method: "POST",
      url: "https://api.brawlstars.com/v1/custom",
      body: { a: 1, b: 3 },
    });

    expect(first).toBe(second);
    expect(first).not.toBe(third);
  });

  it("uses only default whitelisted headers unless overridden", () => {
    expect(DEFAULT_CACHE_HEADER_WHITELIST).toEqual(["accept-language"]);
  });
});
