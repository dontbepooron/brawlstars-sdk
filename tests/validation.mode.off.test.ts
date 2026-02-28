import { describe, expect, it } from "vitest";

import { BrawlStarsClient } from "../src/index.js";
import { jsonResponse } from "./fixtures.js";

describe("validation off mode", () => {
  it("returns raw payload and does not throw", async () => {
    const client = new BrawlStarsClient({
      token: "token",
      validation: "off",
      retries: 1,
      fetch: async () => jsonResponse({ invalid: true }),
    });

    await expect(client.players.get("#PLAYER")).resolves.toEqual({ invalid: true });
  });
});
