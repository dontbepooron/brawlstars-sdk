import { describe, expect, it } from "vitest";

import { BrawlStarsClient, RateLimitError } from "../src/index.js";
import { jsonResponse } from "./fixtures.js";

describe("rate-limit error metadata", () => {
  it("exposes retryAfter seconds in RateLimitError", async () => {
    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      fetch: async () => jsonResponse({ reason: "ratelimit" }, { status: 429 }, { "retry-after": "4" }),
    });

    await expect(client.players.get("#PLAYER")).rejects.toBeInstanceOf(RateLimitError);

    try {
      await client.players.get("#PLAYER");
    } catch (error) {
      const rateLimitError = error as RateLimitError;
      expect(rateLimitError.retryAfter).toBe(4);
      expect(typeof rateLimitError.retryAfter).toBe("number");
      expect(rateLimitError.statusCode).toBe(429);
    }
  });
});
