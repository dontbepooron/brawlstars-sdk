import { describe, expect, it, vi } from "vitest";

import { BrawlStarsClient } from "../src/index.js";
import { jsonResponse, makePlayer } from "./fixtures.js";

describe("retry-after http-date", () => {
  it("derives retry delay from HTTP-date header", async () => {
    vi.useFakeTimers({ now: new Date("2026-01-01T00:00:00.000Z") });

    try {
      let calls = 0;
      const retryAt = new Date(Date.now() + 3_000).toUTCString();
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
            return jsonResponse({ reason: "slow down" }, { status: 429 }, { "Retry-After": retryAt });
          }

          return jsonResponse(makePlayer());
        },
      });

      const pending = client.players.get("#PLAYER");
      await vi.advanceTimersByTimeAsync(2_999);
      expect(calls).toBe(1);
      await vi.advanceTimersByTimeAsync(1);
      await pending;
      expect(calls).toBe(2);
    } finally {
      vi.useRealTimers();
    }
  });
});
