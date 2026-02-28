import type { CursorPaginationQuery } from "./api.js";
import type { RequestOptions } from "./client.js";

/**
 * Shared options for paginated endpoints.
 */
export interface PaginatedEndpointOptions extends RequestOptions, CursorPaginationQuery {}

/**
 * Options for `players.get`.
 */
export type GetPlayerOptions = RequestOptions;

/**
 * Options for `players.getBattleLog`.
 */
export type GetPlayerBattleLogOptions = RequestOptions;

/**
 * Options for `clubs.get`.
 */
export type GetClubOptions = RequestOptions;

/**
 * Options for `clubs.getMembers`.
 */
export type GetClubMembersOptions = PaginatedEndpointOptions;

/**
 * Options for `rankings.getClubs`.
 */
export type GetClubRankingsOptions = PaginatedEndpointOptions;

/**
 * Options for `rankings.getPlayers`.
 */
export type GetPlayerRankingsOptions = PaginatedEndpointOptions;

/**
 * Options for `rankings.getBrawlers`.
 */
export type GetBrawlerRankingsOptions = PaginatedEndpointOptions;

/**
 * Options for `brawlers.list`.
 */
export type ListBrawlersOptions = PaginatedEndpointOptions;

/**
 * Options for `brawlers.get`.
 */
export type GetBrawlerOptions = RequestOptions;

/**
 * Options for `gamemodes.list`.
 */
export type ListGameModesOptions = PaginatedEndpointOptions;

/**
 * Options for `events.getRotation`.
 */
export type GetEventRotationOptions = RequestOptions;
