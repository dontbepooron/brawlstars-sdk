import { describe, expect, it } from "vitest";

import { BrawlStarsClient } from "../src/index.js";
import {
  jsonResponse,
  makeBrawler,
  makeClubMember,
  makeClubRanking,
  makeEventType,
  makePlayerRanking,
} from "./fixtures.js";

describe("method overloads", () => {
  it("supports opts-only signatures for paginated endpoints", async () => {
    const responses = [
      jsonResponse([makeClubMember()]),
      jsonResponse([makeClubRanking()]),
      jsonResponse([makePlayerRanking()]),
      jsonResponse([makeBrawler()]),
      jsonResponse([makeEventType()]),
    ];

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      fetch: async () => {
        const response = responses.shift();
        if (!response) {
          throw new Error("Unexpected fetch call");
        }
        return response;
      },
    });

    const members = await client.clubs.getMembers("#CLUB", { limit: 5, timeoutMs: 1000 });
    const clubs = await client.rankings.getClubs("global", { after: "cursor", limit: 5 });
    const brawlerRanks = await client.rankings.getBrawlers("global", 1, { before: "cursor" });
    const brawlers = await client.brawlers.list({ limit: 3 });
    const modes = await client.gamemodes.list({ limit: 3 });

    expect(members.items).toHaveLength(1);
    expect(clubs.items).toHaveLength(1);
    expect(brawlerRanks.items).toHaveLength(1);
    expect(brawlers.items).toHaveLength(1);
    expect(modes.items).toHaveLength(1);
  });

  it("keeps legacy signatures functional", async () => {
    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      fetch: async () => jsonResponse([makeClubMember()]),
    });

    const members = await client.clubs.getMembers("#CLUB", { limit: 1 }, { timeoutMs: 1000 });

    expect(members.items).toHaveLength(1);
  });
});
