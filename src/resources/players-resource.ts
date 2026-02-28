import type { BattleLogResponse, EntityTag, Player } from "../types/api.js";
import type {
  GetPlayerBattleLogOptions,
  GetPlayerOptions,
} from "../types/method-options.js";
import type { HttpClient } from "../internal/http-client.js";
import { endpointParsers } from "../internal/response-parsers.js";
import { encodeTag } from "../utils/tag.js";

/**
 * Player endpoint group.
 */
export class PlayersResource {
  public constructor(private readonly http: HttpClient) {}

  /**
   * Get a player profile by tag.
   *
   * @example
   * const player = await client.players.get("#2PP");
   */
  public get(playerTag: EntityTag, opts?: GetPlayerOptions): Promise<Player> {
    return this.http.request({
      endpoint: "players.get",
      method: "GET",
      path: `/players/${encodeTag(playerTag)}`,
      options: opts,
      parser: endpointParsers["players.get"],
    });
  }

  /**
   * Get recent battle log entries for a player.
   *
   * @example
   * const battles = await client.players.getBattleLog("#2PP");
   */
  public getBattleLog(
    playerTag: EntityTag,
    opts?: GetPlayerBattleLogOptions,
  ): Promise<BattleLogResponse> {
    return this.http.request({
      endpoint: "players.getBattleLog",
      method: "GET",
      path: `/players/${encodeTag(playerTag)}/battlelog`,
      options: opts,
      parser: endpointParsers["players.getBattleLog"],
    });
  }
}
