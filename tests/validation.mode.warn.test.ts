import { describe, expect, it, vi } from "vitest";

import { BrawlStarsClient } from "../src/index.js";
import { jsonResponse } from "./fixtures.js";

describe("validation warn mode", () => {
  it("logs a warning and returns raw payload", async () => {
    const warn = vi.fn();

    const client = new BrawlStarsClient({
      token: "token",
      validation: "warn",
      retries: 1,
      fetch: async () => jsonResponse({ invalid: true }),
      logger: { warn },
    });

    const payload = await client.players.get("#PLAYER");

    expect(payload).toEqual({ invalid: true });
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
