import { describe, expect, it } from "vitest";

import { BrawlStarsClient } from "../src/index.js";
import { jsonResponse, makePlayer } from "./fixtures.js";

describe("hooks", () => {
  it("runs beforeRequest and afterResponse hooks", async () => {
    const hookCalls: string[] = [];
    let authHeaderValue = "";

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      hooks: {
        beforeRequest: (ctx) => {
          hookCalls.push(`before:${ctx.endpoint}:${ctx.attempt}`);
          authHeaderValue = ctx.headers.authorization ?? "";
        },
        afterResponse: (ctx) => {
          hookCalls.push(`after:${ctx.endpoint}:${ctx.statusCode}`);
        },
      },
      fetch: async () => jsonResponse(makePlayer()),
    });

    await client.players.get("#PLAYER");

    expect(hookCalls).toEqual([
      "before:players.get:1",
      "after:players.get:200",
    ]);
    expect(authHeaderValue).toBe("[REDACTED]");
  });

  it("runs onError hook on failures", async () => {
    const errors: string[] = [];

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      hooks: {
        onError: (ctx) => {
          errors.push(`${ctx.endpoint}:${ctx.error.name}:${ctx.willRetry}`);
        },
      },
      fetch: async () => jsonResponse({ reason: "notFound" }, { status: 404 }),
    });

    await expect(client.players.get("#PLAYER")).rejects.toThrow();

    expect(errors).toEqual(["players.get:ClientError:false"]);
  });
});
