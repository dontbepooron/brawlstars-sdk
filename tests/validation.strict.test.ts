import { describe, expect, it } from "vitest";

import { BrawlStarsClient, ValidationError } from "../src/index.js";
import { jsonResponse } from "./fixtures.js";

describe("validation strict mode", () => {
  it("throws validation error for invalid response payload", async () => {
    const client = new BrawlStarsClient({
      token: "token",
      validation: "strict",
      retries: 1,
      fetch: async () => jsonResponse({ invalid: true }),
    });

    await expect(client.players.get("#PLAYER")).rejects.toBeInstanceOf(ValidationError);
  });
});
