import type {
  ApiListResponse,
  Battle,
  BattleLogResponse,
  Brawler,
  BrawlersResponse,
  Club,
  ClubMember,
  ClubMembersResponse,
  ClubRanking,
  ClubRankingsResponse,
  EventRotationResponse,
  EventType,
  GameModesResponse,
  Player,
  PlayerRanking,
  PlayerRankingsResponse,
  ScheduledEvent,
} from "../types/api.js";
import type { EndpointName } from "../types/client.js";
import { isRecord } from "../validation/guards.js";
import { normalizeListResponse } from "../validation/list-response.js";
import {
  isBattle,
  isBrawler,
  isClub,
  isClubMember,
  isClubRanking,
  isEventType,
  isPlayer,
  isPlayerRanking,
  isScheduledEvent,
} from "../validation/validators.js";

/**
 * Endpoint parser function with optional runtime validation.
 */
export type EndpointParser<TResponse> = (payload: unknown, validate: boolean) => TResponse;

/**
 * Endpoint parser map used by the core HTTP layer.
 */
export interface EndpointParserMap {
  "players.get": EndpointParser<Player>;
  "players.getBattleLog": EndpointParser<BattleLogResponse>;
  "clubs.get": EndpointParser<Club>;
  "clubs.getMembers": EndpointParser<ClubMembersResponse>;
  "rankings.getClubs": EndpointParser<ClubRankingsResponse>;
  "rankings.getPlayers": EndpointParser<PlayerRankingsResponse>;
  "rankings.getBrawlers": EndpointParser<PlayerRankingsResponse>;
  "brawlers.list": EndpointParser<BrawlersResponse>;
  "brawlers.get": EndpointParser<Brawler>;
  "gamemodes.list": EndpointParser<GameModesResponse>;
  "events.getRotation": EndpointParser<EventRotationResponse>;
}

function parseSingle<TResponse>(
  endpoint: EndpointName,
  payload: unknown,
  validate: boolean,
  guard: (value: unknown) => value is TResponse,
): TResponse {
  if (!validate) {
    return payload as TResponse;
  }

  if (!guard(payload)) {
    throw new Error(`Response validation failed for endpoint '${endpoint}'.`);
  }

  return payload;
}

function normalizeListWithoutValidation<TItem>(payload: unknown): ApiListResponse<TItem> {
  if (Array.isArray(payload)) {
    return { items: payload as TItem[] };
  }

  if (!isRecord(payload)) {
    throw new Error("Expected list response object or array.");
  }

  if (!Array.isArray(payload.items)) {
    throw new Error("Expected `items` array in list response.");
  }

  if (payload.paging !== undefined && !isRecord(payload.paging)) {
    throw new Error("Invalid `paging` value in list response.");
  }

  return {
    items: payload.items as TItem[],
    paging: payload.paging as ApiListResponse<TItem>["paging"],
  };
}

function parseList<TItem>(
  endpoint: EndpointName,
  payload: unknown,
  validate: boolean,
  guard: (value: unknown) => value is TItem,
): ApiListResponse<TItem> {
  if (!validate) {
    return normalizeListWithoutValidation(payload);
  }

  try {
    return normalizeListResponse(payload, guard);
  } catch (error) {
    throw new Error(
      `Response validation failed for endpoint '${endpoint}': ${(error as Error).message}`,
    );
  }
}

/**
 * Strongly-typed response parsers for all public API methods.
 */
export const endpointParsers: EndpointParserMap = {
  "players.get": (payload, validate) => parseSingle("players.get", payload, validate, isPlayer),
  "players.getBattleLog": (payload, validate) =>
    parseList<Battle>("players.getBattleLog", payload, validate, isBattle),
  "clubs.get": (payload, validate) => parseSingle("clubs.get", payload, validate, isClub),
  "clubs.getMembers": (payload, validate) =>
    parseList<ClubMember>("clubs.getMembers", payload, validate, isClubMember),
  "rankings.getClubs": (payload, validate) =>
    parseList<ClubRanking>("rankings.getClubs", payload, validate, isClubRanking),
  "rankings.getPlayers": (payload, validate) =>
    parseList<PlayerRanking>("rankings.getPlayers", payload, validate, isPlayerRanking),
  "rankings.getBrawlers": (payload, validate) =>
    parseList<PlayerRanking>("rankings.getBrawlers", payload, validate, isPlayerRanking),
  "brawlers.list": (payload, validate) => parseList<Brawler>("brawlers.list", payload, validate, isBrawler),
  "brawlers.get": (payload, validate) => parseSingle("brawlers.get", payload, validate, isBrawler),
  "gamemodes.list": (payload, validate) =>
    parseList<EventType>("gamemodes.list", payload, validate, isEventType),
  "events.getRotation": (payload, validate) =>
    parseList<ScheduledEvent>("events.getRotation", payload, validate, isScheduledEvent),
};
