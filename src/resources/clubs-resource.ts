import type {
  Club,
  ClubMembersResponse,
  CursorPaginationQuery,
  EntityTag,
} from "../types/api.js";
import type { RequestOptions } from "../types/client.js";
import type {
  GetClubMembersOptions,
  GetClubOptions,
} from "../types/method-options.js";
import type { HttpClient } from "../internal/http-client.js";
import { endpointParsers } from "../internal/response-parsers.js";
import { normalizeCursorPaginationQuery } from "../utils/pagination.js";
import { resolvePaginatedArgs } from "../utils/options.js";
import { encodeTag } from "../utils/tag.js";

/**
 * Club endpoint group.
 */
export class ClubsResource {
  public constructor(private readonly http: HttpClient) {}

  /**
   * Get full club details by tag.
   */
  public get(clubTag: EntityTag, opts?: GetClubOptions): Promise<Club> {
    return this.http.request({
      endpoint: "clubs.get",
      method: "GET",
      path: `/clubs/${encodeTag(clubTag)}`,
      options: opts,
      parser: endpointParsers["clubs.get"],
    });
  }

  /**
   * List members for a club with optional cursor pagination.
   */
  public getMembers(clubTag: EntityTag, opts?: GetClubMembersOptions): Promise<ClubMembersResponse>;
  /**
   * @deprecated Use `getMembers(clubTag, opts?)`.
   */
  public getMembers(
    clubTag: EntityTag,
    query?: CursorPaginationQuery,
    opts?: RequestOptions,
  ): Promise<ClubMembersResponse>;
  public getMembers(
    clubTag: EntityTag,
    optsOrQuery?: GetClubMembersOptions | CursorPaginationQuery,
    legacyOpts?: RequestOptions,
  ): Promise<ClubMembersResponse> {
    const { query, requestOptions } = resolvePaginatedArgs(optsOrQuery, legacyOpts);

    return this.http.request({
      endpoint: "clubs.getMembers",
      method: "GET",
      path: `/clubs/${encodeTag(clubTag)}/members`,
      query: normalizeCursorPaginationQuery(query),
      options: requestOptions,
      parser: endpointParsers["clubs.getMembers"],
    });
  }
}
