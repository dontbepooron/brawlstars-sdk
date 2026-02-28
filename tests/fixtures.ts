import type {
  Brawler,
  Club,
  ClubMember,
  ClubRanking,
  EventType,
  Player,
  PlayerRanking,
  ScheduledEvent,
} from "../src/index.js";

export function makePlayer(overrides: Partial<Player> = {}): Player {
  return {
    tag: "#PLAYER",
    name: "Player",
    nameColor: "0xffffffff",
    icon: { id: 1 },
    club: {
      tag: "#CLUB",
      name: "Club",
    },
    trophies: 1000,
    highestTrophies: 1200,
    totalPrestigeLevel: 0,
    expLevel: 100,
    expPoints: 1,
    soloVictories: 10,
    duoVictories: 5,
    bestRoboRumbleTime: 0,
    bestTimeAsBigBrawler: 0,
    isQualifiedFromChampionshipChallenge: false,
    "3vs3Victories": 50,
    brawlers: [
      {
        id: 16000000,
        name: { en: "Shelly" },
        rank: 20,
        trophies: 500,
        highestTrophies: 600,
        prestigeLevel: 0,
        power: 11,
        currentWinStreak: 2,
        maxWinStreak: 8,
        gadgets: [{ id: 1, name: { en: "Fast Forward" } }],
        starPowers: [{ id: 1, name: { en: "Shell Shock" } }],
        hyperCharges: [{ id: 1, name: { en: "Hyper" } }],
        gears: [{ id: 1, name: { en: "Damage" }, level: 3 }],
        buffies: {
          gadget: true,
          starPower: true,
          hyperCharge: true,
        },
        skin: {
          id: 1,
          name: { en: "Default" },
        },
      },
    ],
    ...overrides,
  };
}

export function makeClubMember(overrides: Partial<ClubMember> = {}): ClubMember {
  return {
    tag: "#MEMBER",
    name: "Member",
    nameColor: "0xffffffff",
    trophies: 500,
    role: "member",
    icon: { id: 1 },
    ...overrides,
  };
}

export function makeClub(overrides: Partial<Club> = {}): Club {
  return {
    tag: "#CLUB",
    name: "Club",
    description: "Description",
    trophies: 50_000,
    requiredTrophies: 0,
    members: [makeClubMember()],
    type: "open",
    badgeId: 8000000,
    isFamilyFriendly: true,
    ...overrides,
  };
}

export function makePlayerRanking(overrides: Partial<PlayerRanking> = {}): PlayerRanking {
  return {
    tag: "#RANK",
    name: "Ranked",
    nameColor: "0xffffffff",
    rank: 1,
    trophies: 50_000,
    icon: { id: 1 },
    club: { name: "Club" },
    ...overrides,
  };
}

export function makeClubRanking(overrides: Partial<ClubRanking> = {}): ClubRanking {
  return {
    tag: "#CLUB",
    name: "Club",
    trophies: 50_000,
    rank: 1,
    memberCount: 30,
    badgeId: 8000000,
    ...overrides,
  };
}

export function makeBrawler(overrides: Partial<Brawler> = {}): Brawler {
  return {
    id: 16000000,
    name: { en: "Shelly" },
    gadgets: [{ id: 1, name: { en: "Fast Forward" } }],
    starPowers: [{ id: 1, name: { en: "Shell Shock" } }],
    hyperCharges: [{ id: 1, name: { en: "Hyper" } }],
    gears: [{ id: 1, name: { en: "Damage" }, level: 3 }],
    ...overrides,
  };
}

export function makeEventType(overrides: Partial<EventType> = {}): EventType {
  return {
    id: 1,
    name: { en: "Gem Grab" },
    ...overrides,
  };
}

export function makeScheduledEvent(overrides: Partial<ScheduledEvent> = {}): ScheduledEvent {
  return {
    slotId: 1,
    startTime: "2026-01-01T00:00:00.000Z",
    endTime: "2026-01-01T01:00:00.000Z",
    event: {
      id: 1,
      modeId: 1,
      mode: "gemGrab",
      map: { en: "Minecart Madness" },
      modifiers: ["none"],
    },
    ...overrides,
  };
}

export function jsonResponse(
  payload: unknown,
  init: ResponseInit = {},
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(payload), {
    status: init.status ?? 200,
    headers: {
      "content-type": "application/json",
      ...extraHeaders,
      ...(init.headers ? Object.fromEntries(new Headers(init.headers).entries()) : {}),
    },
  });
}
