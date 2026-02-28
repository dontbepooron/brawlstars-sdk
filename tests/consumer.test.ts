import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { describe, expect, it } from "vitest";

const distEntry = path.resolve(process.cwd(), "dist/index.js");

describe.runIf(existsSync(distEntry))("built package consumer", () => {
  it("imports the built package and runs quickstart flow", async () => {
    const moduleUrl = pathToFileURL(distEntry).href;
    const sdkModule = await import(moduleUrl);

    expect(typeof sdkModule.BrawlStarsClient).toBe("function");

    const { BrawlStarsClient } = sdkModule as {
      BrawlStarsClient: new (options: {
        token: string;
        fetch: typeof fetch;
      }) => {
        players: {
          get: (tag: string) => Promise<{ tag: string }>;
        };
      };
    };

    const client = new BrawlStarsClient({
      token: "token",
      fetch: async () =>
        new Response(
          JSON.stringify({
            tag: "#PLAYER",
            name: "Player",
            nameColor: "0xffffffff",
            icon: { id: 1 },
            trophies: 1,
            highestTrophies: 1,
            totalPrestigeLevel: 0,
            expLevel: 1,
            expPoints: 1,
            soloVictories: 0,
            duoVictories: 0,
            bestRoboRumbleTime: 0,
            bestTimeAsBigBrawler: 0,
            isQualifiedFromChampionshipChallenge: false,
            brawlers: [],
            "3vs3Victories": 0,
          }),
          {
            status: 200,
            headers: { "content-type": "application/json" },
          },
        ),
    });

    const player = await client.players.get("#PLAYER");

    expect(player.tag).toBe("#PLAYER");
  });
});
