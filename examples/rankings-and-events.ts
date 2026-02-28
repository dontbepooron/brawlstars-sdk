import { BrawlStarsClient } from "../src/index.js";

const client = new BrawlStarsClient({
  token: process.env.BRAWL_STARS_TOKEN ?? "",
  concurrencyLimit: 4,
});

const [topPlayers, topClubs, events] = await Promise.all([
  client.rankings.getPlayers("global", { limit: 10 }),
  client.rankings.getClubs("global", { limit: 10 }),
  client.events.getRotation(),
]);

console.log("Top player:", topPlayers.items[0]?.name);
console.log("Top club:", topClubs.items[0]?.name);
console.log("Current event slots:", events.items.length);
