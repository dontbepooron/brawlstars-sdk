import { describe, expect, it, vi } from "vitest";

import { BrawlStarsClient } from "../src/index.js";
import { jsonResponse, makePlayer } from "./fixtures.js";

describe("retry-after numeric", () => {
  it("waits at least Retry-After seconds before retrying", async () => {
    vi.useFakeTimers();

    try {
      let calls = 0;
      const client = new BrawlStarsClient({
        token: "token",
        retries: {
          maxAttempts: 2,
          baseDelayMs: 0,
          maxDelayMs: 0,
          backoffFactor: 1,
          jitter: "none",
          retryableStatusCodes: [429],
        },
        fetch: async () => {
          calls += 1;
          if (calls === 1) {
            return jsonResponse({ reason: "slow down" }, { status: 429 }, { "Retry-After": "5" });
          }

          return jsonResponse(makePlayer());
        },
      });

      const pending = client.players.get("#PLAYER");
      await vi.advanceTimersByTimeAsync(4_999);
      expect(calls).toBe(1);
      await vi.advanceTimersByTimeAsync(1);
      await pending;
      expect(calls).toBe(2);
    } finally {
      vi.useRealTimers();
    }
  });
});
