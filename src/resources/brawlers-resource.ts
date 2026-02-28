import type {
  Brawler,
  BrawlerId,
  BrawlersResponse,
  CursorPaginationQuery,
} from "../types/api.js";
import type { RequestOptions } from "../types/client.js";
import type {
  GetBrawlerOptions,
  ListBrawlersOptions,
} from "../types/method-options.js";
import type { HttpClient } from "../internal/http-client.js";
import { endpointParsers } from "../internal/response-parsers.js";
import { normalizeCursorPaginationQuery } from "../utils/pagination.js";
import { resolvePaginatedArgs } from "../utils/options.js";

/**
 * Brawler endpoint group.
 */
export class BrawlersResource {
  public constructor(private readonly http: HttpClient) {}

  /**
   * List all brawlers.
   */
  public list(opts?: ListBrawlersOptions): Promise<BrawlersResponse>;
  /**
   * @deprecated Use `list(opts?)`.
   */
  public list(query?: CursorPaginationQuery, opts?: RequestOptions): Promise<BrawlersResponse>;
  public list(
    optsOrQuery?: ListBrawlersOptions | CursorPaginationQuery,
    legacyOpts?: RequestOptions,
  ): Promise<BrawlersResponse> {
    const { query, requestOptions } = resolvePaginatedArgs(optsOrQuery, legacyOpts);

    return this.http.request({
      endpoint: "brawlers.list",
      method: "GET",
      path: "/brawlers",
      query: normalizeCursorPaginationQuery(query),
      options: requestOptions,
      parser: endpointParsers["brawlers.list"],
    });
  }

  /**
   * Get one brawler by identifier.
   */
  public get(brawlerId: BrawlerId, opts?: GetBrawlerOptions): Promise<Brawler> {
    return this.http.request({
      endpoint: "brawlers.get",
      method: "GET",
      path: `/brawlers/${encodeURIComponent(String(brawlerId))}`,
      options: opts,
      parser: endpointParsers["brawlers.get"],
    });
  }
}
