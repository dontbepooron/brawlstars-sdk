import { describe, expect, it, vi } from "vitest";

import { BrawlStarsClient, TimeoutError } from "../src/index.js";
import { jsonResponse, makePlayer } from "./fixtures.js";

describe("http core", () => {
  it("times out with AbortController and cleans timers", async () => {
    vi.useFakeTimers();
    try {
      const client = new BrawlStarsClient({
        token: "token",
        retries: 1,
        timeoutMs: 5,
        fetch: async (_input, init) => {
          return await new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => {
              reject(new DOMException("Aborted", "AbortError"));
            }, { once: true });
          });
        },
      });

      const request = client.players.get("#PLAYER");
      const rejection = expect(request).rejects.toBeInstanceOf(TimeoutError);
      await vi.advanceTimersByTimeAsync(10);

      await rejection;
      await Promise.resolve();
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it("respects configured concurrency limit", async () => {
    let inFlight = 0;
    let maxInFlight = 0;

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      concurrencyLimit: 2,
      fetch: async () => {
        inFlight += 1;
        maxInFlight = Math.max(maxInFlight, inFlight);

        await new Promise((resolve) => {
          setTimeout(resolve, 10);
        });

        inFlight -= 1;
        return jsonResponse(makePlayer());
      },
    });

    await Promise.all([
      client.players.get("#P1"),
      client.players.get("#P2"),
      client.players.get("#P3"),
      client.players.get("#P4"),
      client.players.get("#P5"),
    ]);

    expect(maxInFlight).toBeLessThanOrEqual(2);
  });
});
