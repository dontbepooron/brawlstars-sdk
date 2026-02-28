import { describe, expect, it } from "vitest";

import { BrawlStarsClient, ValidationError } from "../src/index.js";
import {
  jsonResponse,
  makeBrawler,
  makeClub,
  makeClubMember,
  makeEventType,
  makePlayer,
  makePlayerRanking,
  makeScheduledEvent,
} from "./fixtures.js";

describe("parsing and endpoint coverage", () => {
  it("normalizes array list payloads to { items }", async () => {
    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      fetch: async () => jsonResponse([makeClubMember()]),
    });

    const members = await client.clubs.getMembers("#CLUB");
    const firstMember = members.items[0];

    expect(members.items).toHaveLength(1);
    expect(firstMember?.tag).toBe("#MEMBER");
  });

  it("keeps paging metadata when present", async () => {
    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      fetch: async () => jsonResponse({
        items: [makePlayerRanking()],
        paging: {
          cursors: {
            before: "cursor-before",
            after: "cursor-after",
          },
        },
      }),
    });

    const rankings = await client.rankings.getPlayers("global");

    expect(rankings.items).toHaveLength(1);
    expect(rankings.paging?.cursors?.after).toBe("cursor-after");
  });

  it("throws ValidationError on invalid schema", async () => {
    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      validateResponses: true,
      fetch: async () => jsonResponse({ unexpected: true }),
    });

    await expect(client.players.get("#PLAYER")).rejects.toBeInstanceOf(ValidationError);
  });

  it("supports all endpoint groups with strong parsing", async () => {
    const responses = [
      jsonResponse(makePlayer()),
      jsonResponse([
        {
          battleTime: "2026-01-01T00:00:00.000Z",
          battle: { result: "victory" },
          event: {
            id: 1,
            modeId: 1,
            mode: "gemGrab",
            map: { en: "Minecart Madness" },
          },
        },
      ]),
      jsonResponse([makePlayerRanking()]),
      jsonResponse(makeClub()),
      jsonResponse([makeBrawler()]),
      jsonResponse(makeBrawler()),
      jsonResponse([makeEventType()]),
      jsonResponse([makeScheduledEvent()]),
    ];

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      fetch: async () => {
        const response = responses.shift();
        if (!response) {
          throw new Error("Unexpected fetch call.");
        }
        return response;
      },
    });

    const player = await client.players.get("#PLAYER");
    const battleLog = await client.players.getBattleLog("#PLAYER");
    const rankings = await client.rankings.getPlayers("global");
    const club = await client.clubs.get("#CLUB");
    const brawlers = await client.brawlers.list();
    const brawler = await client.brawlers.get(16000000);
    const modes = await client.gamemodes.list();
    const events = await client.events.getRotation();

    const firstRanking = rankings.items[0];
    const firstBrawler = brawlers.items[0];
    const firstMode = modes.items[0];
    const firstEvent = events.items[0];

    expect(player.tag).toBe("#PLAYER");
    expect(battleLog.items).toHaveLength(1);
    expect(firstRanking?.rank).toBe(1);
    expect(club.tag).toBe("#CLUB");
    expect(firstBrawler?.id).toBe(16000000);
    expect(brawler.id).toBe(16000000);
    expect(firstMode?.id).toBe(1);
    expect(firstEvent?.slotId).toBe(1);
  });
});
