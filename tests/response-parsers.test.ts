import { describe, expect, it } from "vitest";

import { endpointParsers } from "../src/internal/response-parsers.js";
import { makeClubMember, makePlayer, makeScheduledEvent } from "./fixtures.js";

describe("endpointParsers", () => {
  it("supports non-validating parse mode for single payloads", () => {
    const payload = { tag: "#RAW" };
    const parsed = endpointParsers["players.get"](payload, false);

    expect(parsed).toEqual(payload);
  });

  it("supports non-validating list mode for arrays", () => {
    const payload = [{ tag: "#A" }];
    const parsed = endpointParsers["clubs.getMembers"](payload, false);

    expect(parsed.items).toEqual(payload);
  });

  it("supports non-validating list mode for object payloads", () => {
    const parsed = endpointParsers["clubs.getMembers"](
      {
        items: [{ tag: "#A" }],
        paging: {
          cursors: {
            after: "cursor",
          },
        },
      },
      false,
    );

    expect(parsed.items).toHaveLength(1);
    expect(parsed.paging?.cursors?.after).toBe("cursor");
  });

  it("throws parser error for invalid non-validating list payload", () => {
    expect(() => endpointParsers["clubs.getMembers"]("invalid", false)).toThrow(
      "Expected list response object or array.",
    );
  });

  it("throws endpoint-scoped validation errors for validating list payloads", () => {
    expect(() => endpointParsers["rankings.getPlayers"]({ items: [1] }, true)).toThrow(
      "Response validation failed for endpoint 'rankings.getPlayers'",
    );
  });

  it("parses battle log entries with validation", () => {
    const battleLog = endpointParsers["players.getBattleLog"](
      [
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
      ],
      true,
    );

    expect(battleLog.items).toHaveLength(1);
  });

  it("parses strict list payloads across endpoints", () => {
    const members = endpointParsers["clubs.getMembers"]([makeClubMember()], true);
    const events = endpointParsers["events.getRotation"]([makeScheduledEvent()], true);
    const player = endpointParsers["players.get"](makePlayer(), true);

    expect(members.items).toHaveLength(1);
    expect(events.items).toHaveLength(1);
    expect(player.tag).toBe("#PLAYER");
  });
});
