import { describe, expect, it } from "vitest";

import { BrawlStarsClient } from "../src/index.js";
import { jsonResponse, makePlayer } from "./fixtures.js";

describe("cache", () => {
  it("caches GET responses when enabled", async () => {
    let calls = 0;

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      cache: {
        ttlMs: 1_000,
      },
      fetch: async () => {
        calls += 1;
        return jsonResponse(makePlayer({ tag: `#PLAYER${calls}` }));
      },
    });

    const first = await client.players.get("#PLAYER");
    const second = await client.players.get("#PLAYER");

    expect(calls).toBe(1);
    expect(first.tag).toBe("#PLAYER1");
    expect(second.tag).toBe("#PLAYER1");
  });

  it("supports request-level cache override", async () => {
    let calls = 0;

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      cache: true,
      fetch: async () => {
        calls += 1;
        return jsonResponse(makePlayer());
      },
    });

    await client.players.get("#PLAYER", { cache: false });
    await client.players.get("#PLAYER", { cache: false });

    expect(calls).toBe(2);
  });

  it("supports endpoint-level cache invalidation", async () => {
    let calls = 0;

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      cache: true,
      fetch: async () => {
        calls += 1;
        return jsonResponse(makePlayer({ tag: `#P${calls}` }));
      },
    });

    await client.players.get("#PLAYER");
    await client.players.get("#PLAYER");
    const removed = client.invalidateCache("players.get");
    await client.players.get("#PLAYER");

    expect(removed).toBeGreaterThanOrEqual(1);
    expect(calls).toBe(2);
  });

  it("does not cache error responses", async () => {
    let calls = 0;

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      cache: true,
      fetch: async () => {
        calls += 1;
        return jsonResponse({ reason: "boom" }, { status: 500 });
      },
    });

    await expect(client.players.get("#PLAYER")).rejects.toThrow();
    await expect(client.players.get("#PLAYER")).rejects.toThrow();

    expect(calls).toBe(2);
  });

  it("builds cache key without authorization header", async () => {
    let calls = 0;

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      cache: true,
      fetch: async () => {
        calls += 1;
        return jsonResponse(makePlayer());
      },
    });

    await client.players.get("#PLAYER", {
      headers: { Authorization: "Bearer different-token" },
    });
    await client.players.get("#PLAYER");

    expect(calls).toBe(1);
  });

  it("allows overriding cache-key header whitelist from client options", async () => {
    let calls = 0;
    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      cache: true,
      cacheKeyHeaders: [],
      fetch: async () => {
        calls += 1;
        return jsonResponse(makePlayer());
      },
    });

    await client.players.get("#PLAYER", {
      headers: { "Accept-Language": "en-US" },
    });
    await client.players.get("#PLAYER", {
      headers: { "Accept-Language": "fr-FR" },
    });

    expect(calls).toBe(1);
  });
});
