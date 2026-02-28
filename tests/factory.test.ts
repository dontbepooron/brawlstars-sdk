import { describe, expect, it } from "vitest";

import { createBrawlStarsClient } from "../src/index.js";
import { jsonResponse, makePlayer } from "./fixtures.js";

describe("createBrawlStarsClient", () => {
  it("creates a working client instance", async () => {
    const client = createBrawlStarsClient({
      token: "token",
      retries: 1,
      fetch: async () => jsonResponse(makePlayer()),
    });

    const player = await client.players.get("#PLAYER");

    expect(player.tag).toBe("#PLAYER");
  });
});
