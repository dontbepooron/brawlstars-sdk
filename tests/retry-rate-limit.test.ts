import { describe, expect, it } from "vitest";

import { BrawlStarsClient, RateLimitError } from "../src/index.js";
import { jsonResponse, makePlayer } from "./fixtures.js";

describe("retry rate-limit", () => {
  it("retries on 429 and succeeds", async () => {
    const responses = [
      jsonResponse({ reason: "ratelimit" }, { status: 429 }, { "retry-after": "0" }),
      jsonResponse(makePlayer()),
    ];

    const client = new BrawlStarsClient({
      token: "token",
      retries: {
        maxAttempts: 2,
        baseDelayMs: 0,
        maxDelayMs: 0,
        backoffFactor: 2,
        jitter: "none",
        retryableStatusCodes: [429],
      },
      fetch: async () => {
        const response = responses.shift();
        if (!response) {
          throw new Error("Unexpected fetch call");
        }

        return response;
      },
    });

    const player = await client.players.get("#PLAYER");

    expect(player.tag).toBe("#PLAYER");
  });

  it("exposes retryAfterMs on final 429 failure", async () => {
    const client = new BrawlStarsClient({
      token: "token",
      retries: {
        maxAttempts: 1,
        baseDelayMs: 0,
        maxDelayMs: 0,
        backoffFactor: 2,
        jitter: "none",
        retryableStatusCodes: [429],
      },
      fetch: async () =>
        jsonResponse({ reason: "ratelimit" }, { status: 429 }, { "retry-after": "2" }),
    });

    await expect(client.players.get("#PLAYER")).rejects.toBeInstanceOf(RateLimitError);

    try {
      await client.players.get("#PLAYER");
    } catch (error) {
      const rateLimitError = error as RateLimitError;
      expect(rateLimitError.retryAfter).toBe(2);
      expect(rateLimitError.retryAfterMs).toBe(2000);
      expect(rateLimitError.statusCode).toBe(429);
    }
  });
});
