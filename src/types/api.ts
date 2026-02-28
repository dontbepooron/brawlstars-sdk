/**
 * Player or club tag used by the official API.
 */
export type EntityTag = `#${string}` | string;

/**
 * Country code accepted by ranking endpoints.
 */
export type CountryCode = "global" | string;

/**
 * Brawler identifier used by brawler endpoints.
 */
export type BrawlerId = string | number;

/**
 * Cursor set used by paginated Brawl Stars list responses.
 */
export interface PagingCursors {
  before?: string | undefined;
  after?: string | undefined;
}

/**
 * Pagination metadata wrapper.
 */
export interface Paging {
  cursors?: PagingCursors | undefined;
}

/**
 * Normalized list response shape returned by this client.
 */
export interface ApiListResponse<TItem> {
  items: TItem[];
  paging?: Paging | undefined;
}

/**
 * Common query parameters for cursor-based endpoints.
 */
export interface CursorPaginationQuery {
  before?: string | undefined;
  after?: string | undefined;
  limit?: number | undefined;
}

/**
 * Localized name payload. The API export does not provide locale keys,
 * so values are represented as a dictionary.
 */
export interface JsonLocalizedName {
  [locale: string]: string;
}

/**
 * Generic accessory model (gadgets and similar unlocks).
 */
export interface Accessory {
  id: number;
  name: JsonLocalizedName;
}

/**
 * Star power model.
 */
export interface StarPower {
  id: number;
  name: JsonLocalizedName;
}

/**
 * Hyper charge model.
 */
export interface HyperCharge {
  id: number;
  name: JsonLocalizedName;
}

/**
 * Gear model with level information.
 */
export interface GearStat {
  id: number;
  name: JsonLocalizedName;
  level: number;
}

/**
 * Skin model for brawler stats.
 */
export interface Skin {
  id: number;
  name: JsonLocalizedName;
}

/**
 * Brawler buff toggles available for a player.
 */
export interface BrawlerBuffies {
  gadget: boolean;
  starPower: boolean;
  hyperCharge: boolean;
}

/**
 * Detailed brawler stats for a specific player.
 */
export interface BrawlerStat {
  id: number;
  name: JsonLocalizedName;
  rank: number;
  trophies: number;
  highestTrophies: number;
  prestigeLevel: number;
  power: number;
  currentWinStreak: number;
  maxWinStreak: number;
  gadgets: Accessory[];
  starPowers: StarPower[];
  hyperCharges: HyperCharge[];
  gears: GearStat[];
  buffies: BrawlerBuffies;
  skin: Skin;
}

/**
 * Basic player icon descriptor.
 */
export interface PlayerIcon {
  id: number;
}

/**
 * Player club information embedded in player responses.
 */
export interface PlayerClub {
  tag: string;
  name: string;
}

/**
 * Main player model.
 */
export interface Player {
  tag: string;
  name: string;
  nameColor: string;
  icon: PlayerIcon;
  club?: PlayerClub | undefined;
  trophies: number;
  highestTrophies: number;
  totalPrestigeLevel: number;
  expLevel: number;
  expPoints: number;
  soloVictories: number;
  duoVictories: number;
  bestRoboRumbleTime: number;
  bestTimeAsBigBrawler: number;
  isQualifiedFromChampionshipChallenge: boolean;
  brawlers: BrawlerStat[];
  "3vs3Victories": number;
}

/**
 * Club member model.
 */
export interface ClubMember {
  tag: string;
  name: string;
  nameColor: string;
  trophies: number;
  role: string;
  icon: PlayerIcon;
}

/**
 * Club model.
 */
export interface Club {
  tag: string;
  name: string;
  description: string;
  trophies: number;
  requiredTrophies: number;
  members: ClubMember[];
  type: string;
  badgeId: number;
  isFamilyFriendly: boolean;
}

/**
 * Club ranking entry.
 */
export interface ClubRanking {
  tag: string;
  name: string;
  trophies: number;
  rank: number;
  memberCount: number;
  badgeId: number;
}

/**
 * Player club info inside ranking entries.
 */
export interface PlayerRankingClub {
  name: string;
}

/**
 * Player ranking entry.
 */
export interface PlayerRanking {
  tag: string;
  name: string;
  nameColor: string;
  rank: number;
  trophies: number;
  icon: PlayerIcon;
  club: PlayerRankingClub;
}

/**
 * Static brawler metadata.
 */
export interface Brawler {
  id: number;
  name: JsonLocalizedName;
  gadgets: Accessory[];
  starPowers: StarPower[];
  hyperCharges: HyperCharge[];
  gears: GearStat[];
}

/**
 * Game mode descriptor.
 */
export interface EventType {
  id: number;
  name: JsonLocalizedName;
}

/**
 * Scheduled event location details.
 */
export interface ScheduledEventLocation {
  id: number;
  modeId: number;
  mode: string;
  map: JsonLocalizedName;
  modifiers?: string[] | undefined;
}

/**
 * Scheduled event entry in the event rotation response.
 */
export interface ScheduledEvent {
  slotId: number;
  startTime: string;
  endTime: string;
  event: ScheduledEventLocation;
}

/**
 * Event payload in battle log entries.
 */
export interface Event {
  id: number;
  modeId: number;
  mode: string;
  map: JsonLocalizedName;
}

/**
 * Battle result payload is not expanded in the source export.
 */
export interface BattleResult {
  [key: string]: unknown;
}

/**
 * Battle log entry.
 */
export interface Battle {
  battleTime: string;
  battle: BattleResult;
  event: Event;
}

/**
 * Standard client error body returned by non-2xx responses.
 */
export interface ClientErrorResponse {
  reason: string;
  message: string;
  type: string;
  detail?: Record<string, unknown> | undefined;
}

/**
 * Battle log response.
 */
export type BattleLogResponse = ApiListResponse<Battle>;

/**
 * Club members response.
 */
export type ClubMembersResponse = ApiListResponse<ClubMember>;

/**
 * Club rankings response.
 */
export type ClubRankingsResponse = ApiListResponse<ClubRanking>;

/**
 * Player rankings response.
 */
export type PlayerRankingsResponse = ApiListResponse<PlayerRanking>;

/**
 * Brawler list response.
 */
export type BrawlersResponse = ApiListResponse<Brawler>;

/**
 * Game modes response.
 */
export type GameModesResponse = ApiListResponse<EventType>;

/**
 * Event rotation response.
 */
export type EventRotationResponse = ApiListResponse<ScheduledEvent>;
