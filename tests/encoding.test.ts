import { describe, expect, it } from "vitest";

import { BrawlStarsClient, encodeTag } from "../src/index.js";
import { jsonResponse, makePlayer } from "./fixtures.js";

describe("encoding", () => {
  it("encodes player tags with # in request URLs", async () => {
    let capturedUrl = "";

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      fetch: async (input) => {
        capturedUrl = String(input);
        return jsonResponse(makePlayer());
      },
    });

    await client.players.get("#2ABC");

    expect(capturedUrl).toContain("/players/%232ABC");
  });

  it("encodes club tags with # in request URLs", async () => {
    let capturedUrl = "";

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      fetch: async (input) => {
        capturedUrl = String(input);
        return jsonResponse({
          tag: "#2ABC",
          name: "Club",
          description: "",
          trophies: 1,
          requiredTrophies: 0,
          members: [],
          type: "open",
          badgeId: 1,
          isFamilyFriendly: true,
        });
      },
    });

    await client.clubs.get("#2ABC");

    expect(capturedUrl).toContain("/clubs/%232ABC");
  });

  it("normalizes spaces and uppercases by default", () => {
    expect(encodeTag("  2ab c ")).toBe("%232ABC");
  });

  it("supports preserving case when uppercase is disabled", () => {
    expect(encodeTag(" 2AbC ", { uppercase: false })).toBe("%232AbC");
  });
});
