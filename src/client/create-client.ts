import { BrawlStarsClient } from "./brawl-stars-client.js";
import type { BrawlStarsClientOptions } from "../types/client.js";

/**
 * Convenience factory for creating a `BrawlStarsClient`.
 */
export function createBrawlStarsClient(options: BrawlStarsClientOptions): BrawlStarsClient {
  return new BrawlStarsClient(options);
}
