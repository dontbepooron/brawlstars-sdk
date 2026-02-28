import { describe, expect, it } from "vitest";

import { BrawlStarsClient } from "../src/index.js";

const token = process.env.BRAWLSTARS_TOKEN;
const playerTag = process.env.BRAWLSTARS_PLAYER_TAG;

describe.runIf(Boolean(token) && Boolean(playerTag))("live integration", () => {
  it("fetches a real player profile when token and tag are provided", async () => {
    const client = new BrawlStarsClient({
      token: token ?? "",
      retries: 1,
      timeoutMs: 10_000,
      validateResponses: true,
    });

    const player = await client.players.get(playerTag ?? "");

    expect(typeof player.tag).toBe("string");
    expect(player.tag.length).toBeGreaterThan(0);
  });
});
