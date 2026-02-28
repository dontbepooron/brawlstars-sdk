import { describe, expect, it } from "vitest";

import { createCacheKey } from "../src/utils/cache-key.js";

describe("createCacheKey", () => {
  it("ignores volatile headers by default", () => {
    const first = createCacheKey({
      method: "GET",
      url: "https://api.brawlstars.com/v1/players/%232ABC?after=2&limit=1",
      headers: {
        "x-request-id": "abc",
        date: "yesterday",
        traceparent: "trace-a",
      },
    });

    const second = createCacheKey({
      method: "GET",
      url: "https://api.brawlstars.com/v1/players/%232ABC?limit=1&after=2",
      headers: {
        "x-request-id": "def",
        date: "today",
        traceparent: "trace-b",
      },
    });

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
});
