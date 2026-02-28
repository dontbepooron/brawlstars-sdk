import { describe, expect, it } from "vitest";

import { createCacheKey } from "../src/utils/cache-key.js";

describe("cache-key volatile headers", () => {
  it("ignores x-request-id and traceparent by default", () => {
    const keyA = createCacheKey({
      method: "GET",
      url: "https://api.brawlstars.com/v1/players/%232ABC?limit=1&after=2",
      headers: {
        "x-request-id": "req-a",
        traceparent: "trace-a",
      },
    });

    const keyB = createCacheKey({
      method: "GET",
      url: "https://api.brawlstars.com/v1/players/%232ABC?after=2&limit=1",
      headers: {
        "x-request-id": "req-b",
        traceparent: "trace-b",
      },
    });

    expect(keyA).toBe(keyB);
  });

  it("keeps whitelisted header impact deterministic", () => {
    const keyA = createCacheKey(
      {
        method: "GET",
        url: "https://api.brawlstars.com/v1/players/%232ABC",
        headers: {
          "accept-language": "en-US",
          "x-request-id": "req-a",
        },
      },
      ["accept-language"],
    );

    const keyB = createCacheKey(
      {
        method: "GET",
        url: "https://api.brawlstars.com/v1/players/%232ABC",
        headers: {
          "accept-language": "fr-FR",
          "x-request-id": "req-a",
        },
      },
      ["accept-language"],
    );

    expect(keyA).not.toBe(keyB);
  });
});
