import { describe, expect, it } from "vitest";

import {
  isAccessory,
  isBattle,
  isBrawler,
  isBrawlerBuffies,
  isBrawlerStat,
  isClub,
  isClubMember,
  isClubRanking,
  isEvent,
  isEventType,
  isGearStat,
  isHyperCharge,
  isJsonLocalizedName,
  isPlayer,
  isPlayerClub,
  isPlayerIcon,
  isPlayerRanking,
  isPlayerRankingClub,
  isScheduledEvent,
  isScheduledEventLocation,
  isSkin,
  isStarPower,
} from "../src/validation/validators.js";
import {
  makeBrawler,
  makeClub,
  makeClubMember,
  makeClubRanking,
  makeEventType,
  makePlayer,
  makePlayerRanking,
  makeScheduledEvent,
} from "./fixtures.js";

describe("validators", () => {
  it("accepts valid payloads", () => {
    const player = makePlayer();
    const brawler = makeBrawler();
    const scheduledEvent = makeScheduledEvent();
    const firstBrawler = player.brawlers[0];
    const battle = {
      battleTime: "2026-01-01T00:00:00.000Z",
      battle: { result: "victory" },
      event: {
        id: 1,
        modeId: 1,
        mode: "gemGrab",
        map: { en: "Minecart Madness" },
      },
    };

    expect(isJsonLocalizedName({ en: "Name" })).toBe(true);
    expect(isPlayerIcon({ id: 1 })).toBe(true);
    expect(isAccessory(brawler.gadgets[0])).toBe(true);
    expect(isStarPower(brawler.starPowers[0])).toBe(true);
    expect(isHyperCharge(brawler.hyperCharges[0])).toBe(true);
    expect(isGearStat(brawler.gears[0])).toBe(true);
    expect(isSkin(firstBrawler?.skin)).toBe(true);
    expect(isBrawlerBuffies(firstBrawler?.buffies)).toBe(true);
    expect(isBrawlerStat(firstBrawler)).toBe(true);
    expect(isPlayerClub(player.club)).toBe(true);
    expect(isPlayer(player)).toBe(true);
    expect(isClubMember(makeClubMember())).toBe(true);
    expect(isClub(makeClub())).toBe(true);
    expect(isClubRanking(makeClubRanking())).toBe(true);
    expect(isPlayerRankingClub({ name: "Club" })).toBe(true);
    expect(isPlayerRanking(makePlayerRanking())).toBe(true);
    expect(isBrawler(brawler)).toBe(true);
    expect(isEventType(makeEventType())).toBe(true);
    expect(isScheduledEventLocation(scheduledEvent.event)).toBe(true);
    expect(isScheduledEvent(scheduledEvent)).toBe(true);
    expect(isEvent(battle.event)).toBe(true);
    expect(isBattle(battle)).toBe(true);
  });

  it("rejects invalid payloads", () => {
    const player = makePlayer();
    const scheduledEvent = makeScheduledEvent();

    expect(isJsonLocalizedName({ en: 123 })).toBe(false);
    expect(isPlayerIcon({ id: "1" })).toBe(false);
    expect(isAccessory({ id: 1, name: "invalid" })).toBe(false);
    expect(isStarPower({ id: "1", name: { en: "SP" } })).toBe(false);
    expect(isHyperCharge(null)).toBe(false);
    expect(isGearStat({ id: 1, name: { en: "Gear" }, level: "3" })).toBe(false);
    expect(isSkin({ id: "1", name: { en: "Skin" } })).toBe(false);
    expect(isBrawlerBuffies({ gadget: true, starPower: true })).toBe(false);
    expect(isBrawlerStat({ id: 1 })).toBe(false);
    expect(isPlayerClub({ tag: "#TAG" })).toBe(false);
    expect(isPlayer({ ...player, icon: { id: "1" } })).toBe(false);
    expect(isClubMember({ ...makeClubMember(), role: 1 })).toBe(false);
    expect(isClub({ ...makeClub(), members: "invalid" })).toBe(false);
    expect(isClubRanking({ ...makeClubRanking(), memberCount: "30" })).toBe(false);
    expect(isPlayerRankingClub({ title: "Club" })).toBe(false);
    expect(isPlayerRanking({ ...makePlayerRanking(), club: { title: "Club" } })).toBe(false);
    expect(isBrawler({ ...makeBrawler(), gadgets: "invalid" })).toBe(false);
    expect(isEventType({ id: 1, name: "mode" })).toBe(false);
    expect(
      isScheduledEventLocation({
        ...scheduledEvent.event,
        modifiers: [1],
      }),
    ).toBe(false);
    expect(isScheduledEvent({ ...scheduledEvent, event: { id: 1 } })).toBe(false);
    expect(isEvent({ ...scheduledEvent.event, map: "invalid" })).toBe(false);
    expect(isBattle({ battleTime: "x", battle: "invalid", event: {} })).toBe(false);
  });
});
