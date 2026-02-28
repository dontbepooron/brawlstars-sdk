import { describe, expect, it } from "vitest";

import { BrawlStarsClient } from "../src/index.js";
import { jsonResponse, makePlayer, makePlayerRanking } from "./fixtures.js";

describe("retry and rate-limit handling", () => {
  it("retries 429 responses using Retry-After", async () => {
    const responses = [
      jsonResponse({ message: "slow down" }, { status: 429 }, { "retry-after": "0" }),
      jsonResponse(makePlayer()),
    ];

    const fetchCalls: string[] = [];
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
      fetch: async (input) => {
        fetchCalls.push(String(input));
        const response = responses.shift();
        if (!response) {
          throw new Error("Unexpected fetch call.");
        }
        return response;
      },
    });

    const player = await client.players.get("#PLAYER");

    expect(player.tag).toBe("#PLAYER");
    expect(fetchCalls).toHaveLength(2);
  });

  it("backs off after rate-limit budget is exhausted", async () => {
    const callTimes: number[] = [];

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      fetch: async () => {
        callTimes.push(Date.now());
        return jsonResponse(makePlayer(), { status: 200 }, {
          "x-ratelimit-remaining": "0",
          "x-ratelimit-reset-after": "0.05",
        });
      },
    });

    await client.players.get("#PLAYER");
    await client.players.get("#PLAYER", { cache: false });

    expect(callTimes).toHaveLength(2);
    expect((callTimes[1] ?? 0) - (callTimes[0] ?? 0)).toBeGreaterThanOrEqual(40);
  });

  it("applies global throttling across different routes", async () => {
    const callTimes: number[] = [];

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      fetch: async (input) => {
        callTimes.push(Date.now());
        const url = String(input);

        if (url.includes("/players/")) {
          return jsonResponse(makePlayer(), { status: 200 }, {
            "x-ratelimit-remaining": "0",
            "x-ratelimit-reset-after": "0.05",
            "x-ratelimit-scope": "global",
          });
        }

        return jsonResponse([makePlayerRanking()]);
      },
    });

    await client.players.get("#PLAYER");
    await client.rankings.getPlayers("global", { limit: 1, cache: false });

    expect(callTimes).toHaveLength(2);
    expect((callTimes[1] ?? 0) - (callTimes[0] ?? 0)).toBeGreaterThanOrEqual(40);
  });

  it("does not block unrelated routes during route-scoped waits", async () => {
    let rankingCallAt = 0;

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      concurrencyLimit: 1,
      fetch: async (input) => {
        const url = String(input);

        if (url.includes("/rankings/")) {
          rankingCallAt = Date.now();
          return jsonResponse([makePlayerRanking()]);
        }

        if (url.includes("/players/%23PLAYER1")) {
          return jsonResponse(makePlayer(), { status: 200 }, {
            "x-ratelimit-remaining": "0",
            "x-ratelimit-reset-after": "0.12",
            "x-ratelimit-scope": "route",
          });
        }

        return jsonResponse(makePlayer());
      },
    });

    await client.players.get("#PLAYER1", { cache: false });

    const startedAt = Date.now();
    const delayedPlayer = client.players.get("#PLAYER2", { cache: false });
    const rankingPromise = client.rankings.getPlayers("global", { limit: 1, cache: false });

    await rankingPromise;
    await delayedPlayer;

    expect(rankingCallAt).toBeGreaterThan(0);
    expect(rankingCallAt - startedAt).toBeLessThan(80);
  });
});
