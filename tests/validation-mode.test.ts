import { describe, expect, it, vi } from "vitest";

import { BrawlStarsClient } from "../src/index.js";
import type { ResponseValidationError } from "../src/index.js";
import { jsonResponse } from "./fixtures.js";

describe("validation mode", () => {
  it("returns raw payload when validation is off", async () => {
    const client = new BrawlStarsClient({
      token: "token",
      validation: "off",
      retries: 1,
      fetch: async () => jsonResponse({ invalid: true }),
    });

    const player = await client.players.get("#PLAYER");
    expect(player).toEqual({ invalid: true });
  });

  it("warns and returns raw payload when validation is warn", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    try {
      const client = new BrawlStarsClient({
        token: "token",
        validation: "warn",
        retries: 1,
        fetch: async () => jsonResponse({ invalid: true }),
      });

      const player = await client.players.get("#PLAYER");

      expect(player).toEqual({ invalid: true });
      expect(warnSpy).toHaveBeenCalledTimes(1);
      expect(warnSpy.mock.calls[0]?.[0]).toContain("response validation warning");
    } finally {
      warnSpy.mockRestore();
    }
  });

  it("throws ResponseValidationError when validation is strict", async () => {
    const client = new BrawlStarsClient({
      token: "token",
      validation: "strict",
      retries: 1,
      fetch: async () => jsonResponse({ invalid: true }),
    });

    await expect(client.players.get("#PLAYER")).rejects.toMatchObject({
      name: "ResponseValidationError",
      expectedSchema: "players.get",
      actualPayload: { invalid: true },
    } satisfies Partial<ResponseValidationError>);
  });
});
