import type {
  BrawlerId,
  ClubRankingsResponse,
  CountryCode,
  CursorPaginationQuery,
  PlayerRankingsResponse,
} from "../types/api.js";
import type { RequestOptions } from "../types/client.js";
import type {
  GetBrawlerRankingsOptions,
  GetClubRankingsOptions,
  GetPlayerRankingsOptions,
} from "../types/method-options.js";
import type { HttpClient } from "../internal/http-client.js";
import { endpointParsers } from "../internal/response-parsers.js";
import { resolvePaginatedArgs } from "../utils/options.js";
import { normalizeCursorPaginationQuery } from "../utils/pagination.js";

/**
 * Ranking endpoint group.
 */
export class RankingsResource {
  public constructor(private readonly http: HttpClient) {}

  /**
   * Get club rankings for a country or globally.
   */
  public getClubs(
    countryCode: CountryCode,
    opts?: GetClubRankingsOptions,
  ): Promise<ClubRankingsResponse>;
  /**
   * @deprecated Use `getClubs(countryCode, opts?)`.
   */
  public getClubs(
    countryCode: CountryCode,
    query?: CursorPaginationQuery,
    opts?: RequestOptions,
  ): Promise<ClubRankingsResponse>;
  public getClubs(
    countryCode: CountryCode,
    optsOrQuery?: GetClubRankingsOptions | CursorPaginationQuery,
    legacyOpts?: RequestOptions,
  ): Promise<ClubRankingsResponse> {
    const { query, requestOptions } = resolvePaginatedArgs(optsOrQuery, legacyOpts);

    return this.http.request({
      endpoint: "rankings.getClubs",
      method: "GET",
      path: `/rankings/${encodeURIComponent(countryCode)}/clubs`,
      query: normalizeCursorPaginationQuery(query),
      options: requestOptions,
      parser: endpointParsers["rankings.getClubs"],
    });
  }

  /**
   * Get player rankings for a country or globally.
   */
  public getPlayers(
    countryCode: CountryCode,
    opts?: GetPlayerRankingsOptions,
  ): Promise<PlayerRankingsResponse>;
  /**
   * @deprecated Use `getPlayers(countryCode, opts?)`.
   */
  public getPlayers(
    countryCode: CountryCode,
    query?: CursorPaginationQuery,
    opts?: RequestOptions,
  ): Promise<PlayerRankingsResponse>;
  public getPlayers(
    countryCode: CountryCode,
    optsOrQuery?: GetPlayerRankingsOptions | CursorPaginationQuery,
    legacyOpts?: RequestOptions,
  ): Promise<PlayerRankingsResponse> {
    const { query, requestOptions } = resolvePaginatedArgs(optsOrQuery, legacyOpts);

    return this.http.request({
      endpoint: "rankings.getPlayers",
      method: "GET",
      path: `/rankings/${encodeURIComponent(countryCode)}/players`,
      query: normalizeCursorPaginationQuery(query),
      options: requestOptions,
      parser: endpointParsers["rankings.getPlayers"],
    });
  }

  /**
   * Get rankings for one brawler in a country or globally.
   */
  public getBrawlers(
    countryCode: CountryCode,
    brawlerId: BrawlerId,
    opts?: GetBrawlerRankingsOptions,
  ): Promise<PlayerRankingsResponse>;
  /**
   * @deprecated Use `getBrawlers(countryCode, brawlerId, opts?)`.
   */
  public getBrawlers(
    countryCode: CountryCode,
    brawlerId: BrawlerId,
    query?: CursorPaginationQuery,
    opts?: RequestOptions,
  ): Promise<PlayerRankingsResponse>;
  public getBrawlers(
    countryCode: CountryCode,
    brawlerId: BrawlerId,
    optsOrQuery?: GetBrawlerRankingsOptions | CursorPaginationQuery,
    legacyOpts?: RequestOptions,
  ): Promise<PlayerRankingsResponse> {
    const { query, requestOptions } = resolvePaginatedArgs(optsOrQuery, legacyOpts);

    return this.http.request({
      endpoint: "rankings.getBrawlers",
      method: "GET",
      path: `/rankings/${encodeURIComponent(countryCode)}/brawlers/${encodeURIComponent(String(brawlerId))}`,
      query: normalizeCursorPaginationQuery(query),
      options: requestOptions,
      parser: endpointParsers["rankings.getBrawlers"],
    });
  }
}
