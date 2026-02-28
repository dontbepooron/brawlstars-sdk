import { BrawlStarsClient } from "../src/index.js";

const client = new BrawlStarsClient({
  token: process.env.BRAWL_STARS_TOKEN ?? "",
  timeoutMs: 10_000,
  retries: {
    maxAttempts: 4,
    baseDelayMs: 200,
    maxDelayMs: 3_000,
    backoffFactor: 2,
    jitter: "full",
    retryableStatusCodes: [429, 500, 502, 503, 504],
  },
});

const profile = await client.players.get("#PLAYER_TAG");
const battleLog = await client.players.getBattleLog("#PLAYER_TAG");

console.log({
  player: profile.name,
  trophies: profile.trophies,
  battles: battleLog.items.length,
});
