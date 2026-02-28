import type {
  Accessory,
  Brawler,
  BrawlerBuffies,
  BrawlerStat,
  Club,
  ClubMember,
  ClubRanking,
  Event,
  EventType,
  HyperCharge,
  JsonLocalizedName,
  Player,
  PlayerClub,
  PlayerIcon,
  PlayerRanking,
  PlayerRankingClub,
  ScheduledEvent,
  ScheduledEventLocation,
  Skin,
  StarPower,
  GearStat,
  Battle,
} from "../types/api.js";
import { isArrayOf, isBoolean, isNumber, isRecord, isString, isStringMap } from "./guards.js";

function hasString(record: Record<string, unknown>, key: string): boolean {
  return isString(record[key]);
}

function hasNumber(record: Record<string, unknown>, key: string): boolean {
  return isNumber(record[key]);
}

function hasBoolean(record: Record<string, unknown>, key: string): boolean {
  return isBoolean(record[key]);
}

/**
 * Runtime guard for localized names.
 */
export function isJsonLocalizedName(value: unknown): value is JsonLocalizedName {
  return isStringMap(value);
}

/**
 * Runtime guard for player icons.
 */
export function isPlayerIcon(value: unknown): value is PlayerIcon {
  if (!isRecord(value)) {
    return false;
  }

  return hasNumber(value, "id");
}

/**
 * Runtime guard for accessory entries.
 */
export function isAccessory(value: unknown): value is Accessory {
  if (!isRecord(value)) {
    return false;
  }

  return hasNumber(value, "id") && isJsonLocalizedName(value.name);
}

/**
 * Runtime guard for star powers.
 */
export function isStarPower(value: unknown): value is StarPower {
  if (!isRecord(value)) {
    return false;
  }

  return hasNumber(value, "id") && isJsonLocalizedName(value.name);
}

/**
 * Runtime guard for hyper charges.
 */
export function isHyperCharge(value: unknown): value is HyperCharge {
  if (!isRecord(value)) {
    return false;
  }

  return hasNumber(value, "id") && isJsonLocalizedName(value.name);
}

/**
 * Runtime guard for gear stats.
 */
export function isGearStat(value: unknown): value is GearStat {
  if (!isRecord(value)) {
    return false;
  }

  return hasNumber(value, "id") && hasNumber(value, "level") && isJsonLocalizedName(value.name);
}

/**
 * Runtime guard for skins.
 */
export function isSkin(value: unknown): value is Skin {
  if (!isRecord(value)) {
    return false;
  }

  return hasNumber(value, "id") && isJsonLocalizedName(value.name);
}

/**
 * Runtime guard for brawler buff flags.
 */
export function isBrawlerBuffies(value: unknown): value is BrawlerBuffies {
  if (!isRecord(value)) {
    return false;
  }

  return (
    hasBoolean(value, "gadget") &&
    hasBoolean(value, "starPower") &&
    hasBoolean(value, "hyperCharge")
  );
}

/**
 * Runtime guard for brawler stats in player payloads.
 */
export function isBrawlerStat(value: unknown): value is BrawlerStat {
  if (!isRecord(value)) {
    return false;
  }

  return (
    hasNumber(value, "id") &&
    hasNumber(value, "rank") &&
    hasNumber(value, "trophies") &&
    hasNumber(value, "highestTrophies") &&
    hasNumber(value, "prestigeLevel") &&
    hasNumber(value, "power") &&
    hasNumber(value, "currentWinStreak") &&
    hasNumber(value, "maxWinStreak") &&
    isJsonLocalizedName(value.name) &&
    isArrayOf(value.gadgets, isAccessory) &&
    isArrayOf(value.starPowers, isStarPower) &&
    isArrayOf(value.hyperCharges, isHyperCharge) &&
    isArrayOf(value.gears, isGearStat) &&
    isBrawlerBuffies(value.buffies) &&
    isSkin(value.skin)
  );
}

/**
 * Runtime guard for player clubs.
 */
export function isPlayerClub(value: unknown): value is PlayerClub {
  if (!isRecord(value)) {
    return false;
  }

  return hasString(value, "tag") && hasString(value, "name");
}

/**
 * Runtime guard for players.
 */
export function isPlayer(value: unknown): value is Player {
  if (!isRecord(value)) {
    return false;
  }

  const hasClub = value.club === undefined || isPlayerClub(value.club);

  return (
    hasString(value, "tag") &&
    hasString(value, "name") &&
    hasString(value, "nameColor") &&
    isPlayerIcon(value.icon) &&
    hasClub &&
    hasNumber(value, "trophies") &&
    hasNumber(value, "highestTrophies") &&
    hasNumber(value, "totalPrestigeLevel") &&
    hasNumber(value, "expLevel") &&
    hasNumber(value, "expPoints") &&
    hasNumber(value, "soloVictories") &&
    hasNumber(value, "duoVictories") &&
    hasNumber(value, "bestRoboRumbleTime") &&
    hasNumber(value, "bestTimeAsBigBrawler") &&
    hasBoolean(value, "isQualifiedFromChampionshipChallenge") &&
    hasNumber(value, "3vs3Victories") &&
    isArrayOf(value.brawlers, isBrawlerStat)
  );
}

/**
 * Runtime guard for club members.
 */
export function isClubMember(value: unknown): value is ClubMember {
  if (!isRecord(value)) {
    return false;
  }

  return (
    hasString(value, "tag") &&
    hasString(value, "name") &&
    hasString(value, "nameColor") &&
    hasNumber(value, "trophies") &&
    hasString(value, "role") &&
    isPlayerIcon(value.icon)
  );
}

/**
 * Runtime guard for clubs.
 */
export function isClub(value: unknown): value is Club {
  if (!isRecord(value)) {
    return false;
  }

  return (
    hasString(value, "tag") &&
    hasString(value, "name") &&
    hasString(value, "description") &&
    hasNumber(value, "trophies") &&
    hasNumber(value, "requiredTrophies") &&
    isArrayOf(value.members, isClubMember) &&
    hasString(value, "type") &&
    hasNumber(value, "badgeId") &&
    hasBoolean(value, "isFamilyFriendly")
  );
}

/**
 * Runtime guard for club rankings.
 */
export function isClubRanking(value: unknown): value is ClubRanking {
  if (!isRecord(value)) {
    return false;
  }

  return (
    hasString(value, "tag") &&
    hasString(value, "name") &&
    hasNumber(value, "trophies") &&
    hasNumber(value, "rank") &&
    hasNumber(value, "memberCount") &&
    hasNumber(value, "badgeId")
  );
}

/**
 * Runtime guard for ranking club payload.
 */
export function isPlayerRankingClub(value: unknown): value is PlayerRankingClub {
  if (!isRecord(value)) {
    return false;
  }

  return hasString(value, "name");
}

/**
 * Runtime guard for player rankings.
 */
export function isPlayerRanking(value: unknown): value is PlayerRanking {
  if (!isRecord(value)) {
    return false;
  }

  return (
    hasString(value, "tag") &&
    hasString(value, "name") &&
    hasString(value, "nameColor") &&
    hasNumber(value, "rank") &&
    hasNumber(value, "trophies") &&
    isPlayerIcon(value.icon) &&
    isPlayerRankingClub(value.club)
  );
}

/**
 * Runtime guard for brawler metadata.
 */
export function isBrawler(value: unknown): value is Brawler {
  if (!isRecord(value)) {
    return false;
  }

  return (
    hasNumber(value, "id") &&
    isJsonLocalizedName(value.name) &&
    isArrayOf(value.gadgets, isAccessory) &&
    isArrayOf(value.starPowers, isStarPower) &&
    isArrayOf(value.hyperCharges, isHyperCharge) &&
    isArrayOf(value.gears, isGearStat)
  );
}

/**
 * Runtime guard for game mode descriptors.
 */
export function isEventType(value: unknown): value is EventType {
  if (!isRecord(value)) {
    return false;
  }

  return hasNumber(value, "id") && isJsonLocalizedName(value.name);
}

/**
 * Runtime guard for scheduled event locations.
 */
export function isScheduledEventLocation(value: unknown): value is ScheduledEventLocation {
  if (!isRecord(value)) {
    return false;
  }

  const modifiers = value.modifiers;
  const modifiersValid =
    modifiers === undefined || (Array.isArray(modifiers) && modifiers.every((entry) => isString(entry)));

  return (
    hasNumber(value, "id") &&
    hasNumber(value, "modeId") &&
    hasString(value, "mode") &&
    isJsonLocalizedName(value.map) &&
    modifiersValid
  );
}

/**
 * Runtime guard for scheduled events.
 */
export function isScheduledEvent(value: unknown): value is ScheduledEvent {
  if (!isRecord(value)) {
    return false;
  }

  return (
    hasNumber(value, "slotId") &&
    hasString(value, "startTime") &&
    hasString(value, "endTime") &&
    isScheduledEventLocation(value.event)
  );
}

/**
 * Runtime guard for battle events.
 */
export function isEvent(value: unknown): value is Event {
  if (!isRecord(value)) {
    return false;
  }

  return (
    hasNumber(value, "id") &&
    hasNumber(value, "modeId") &&
    hasString(value, "mode") &&
    isJsonLocalizedName(value.map)
  );
}

/**
 * Runtime guard for battle log entries.
 */
export function isBattle(value: unknown): value is Battle {
  if (!isRecord(value)) {
    return false;
  }

  return hasString(value, "battleTime") && isRecord(value.battle) && isEvent(value.event);
}
