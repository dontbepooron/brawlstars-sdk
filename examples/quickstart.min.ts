import { BrawlStarsClient } from "../src/index.js";
const client = new BrawlStarsClient({ token: process.env.BRAWL_STARS_TOKEN ?? "" });
await client.players.get("#PLAYER_TAG");
