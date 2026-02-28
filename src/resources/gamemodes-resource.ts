import type { CursorPaginationQuery, GameModesResponse } from "../types/api.js";
import type { RequestOptions } from "../types/client.js";
import type { ListGameModesOptions } from "../types/method-options.js";
import type { HttpClient } from "../internal/http-client.js";
import { endpointParsers } from "../internal/response-parsers.js";
import { resolvePaginatedArgs } from "../utils/options.js";
import { normalizeCursorPaginationQuery } from "../utils/pagination.js";

/**
 * Game modes endpoint group.
 */
export class GameModesResource {
  public constructor(private readonly http: HttpClient) {}

  /**
   * List available game modes.
   */
  public list(opts?: ListGameModesOptions): Promise<GameModesResponse>;
  /**
   * @deprecated Use `list(opts?)`.
   */
  public list(query?: CursorPaginationQuery, opts?: RequestOptions): Promise<GameModesResponse>;
  public list(
    optsOrQuery?: ListGameModesOptions | CursorPaginationQuery,
    legacyOpts?: RequestOptions,
  ): Promise<GameModesResponse> {
    const { query, requestOptions } = resolvePaginatedArgs(optsOrQuery, legacyOpts);

    return this.http.request({
      endpoint: "gamemodes.list",
      method: "GET",
      path: "/gamemodes",
      query: normalizeCursorPaginationQuery(query),
      options: requestOptions,
      parser: endpointParsers["gamemodes.list"],
    });
  }
}
