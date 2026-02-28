import { HttpClient } from "../internal/http-client.js";
import { BrawlersResource } from "../resources/brawlers-resource.js";
import { ClubsResource } from "../resources/clubs-resource.js";
import { EventsResource } from "../resources/events-resource.js";
import { GameModesResource } from "../resources/gamemodes-resource.js";
import { PlayersResource } from "../resources/players-resource.js";
import { RankingsResource } from "../resources/rankings-resource.js";
import type { BrawlStarsClientOptions } from "../types/client.js";
import type { EndpointName } from "../types/client.js";

/**
 * Main Brawl Stars API client.
 */
export class BrawlStarsClient {
  private readonly http: HttpClient;

  /**
   * Player operations.
   */
  public readonly players: PlayersResource;

  /**
   * Club operations.
   */
  public readonly clubs: ClubsResource;

  /**
   * Ranking operations.
   */
  public readonly rankings: RankingsResource;

  /**
   * Brawler operations.
   */
  public readonly brawlers: BrawlersResource;

  /**
   * Game mode operations.
   */
  public readonly gamemodes: GameModesResource;

  /**
   * Event operations.
   */
  public readonly events: EventsResource;

  /**
   * Create a new API client.
   */
  public constructor(options: BrawlStarsClientOptions) {
    this.http = new HttpClient(options);

    this.players = new PlayersResource(this.http);
    this.clubs = new ClubsResource(this.http);
    this.rankings = new RankingsResource(this.http);
    this.brawlers = new BrawlersResource(this.http);
    this.gamemodes = new GameModesResource(this.http);
    this.events = new EventsResource(this.http);
  }

  /**
   * Clear all in-memory cached responses.
   */
  public clearCache(): void {
    this.http.clearCache();
  }

  /**
   * Invalidate cache entries for one endpoint or all endpoints.
   */
  public invalidateCache(endpoint?: EndpointName): number {
    return this.http.invalidateCache(endpoint);
  }
}
