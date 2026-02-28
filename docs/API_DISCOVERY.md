# Brawl Stars API Discovery

- Source file: `/home/dontbepooron/Brawl Stars API.txt`
- Parsed at (UTC): `2026-02-27T21:49:21.532Z`
- Endpoints detected: **11**
- Models detected: **71**

## Endpoint Inventory

| Method | Path | Summary | 200 Schema | Parameters |
| --- | --- | --- | --- | --- |
| GET | `/players/{playerTag}/battlelog` | Get log of recent battles for a player. | `BattleList` | playerTag* (path:string) |
| GET | `/players/{playerTag}` | Get player information | `Player` | playerTag* (path:string) |
| GET | `/clubs/{clubTag}/members` | List club members. | `ClubMemberList` | clubTag* (path:string), before (query:string), after (query:string), limit (query:integer) |
| GET | `/clubs/{clubTag}` | Get club information. | `Club` | clubTag* (path:string) |
| GET | `/rankings/{countryCode}/clubs` | Get club rankings for a country or global rankings. | `ClubRankingList` | countryCode* (path:string), before (query:string), after (query:string), limit (query:integer) |
| GET | `/rankings/{countryCode}/brawlers/{brawlerId}` | Get brawler rankings for a country or global rankings. | `PlayerRankingList` | countryCode* (path:string), brawlerId* (path:string), before (query:string), after (query:string), limit (query:integer) |
| GET | `/rankings/{countryCode}/players` | Get player rankings for a country or global rankings. | `PlayerRankingList` | countryCode* (path:string), before (query:string), after (query:string), limit (query:integer) |
| GET | `/brawlers` | Get list of available brawlers. | `BrawlerList` | before (query:string), after (query:string), limit (query:integer) |
| GET | `/brawlers/{brawlerId}` | Get information about a brawler. | `Brawler` | brawlerId* (path:string) |
| GET | `/gamemodes` | Get list of all available game modes. | `EventTypeList` | before (query:string), after (query:string), limit (query:integer) |
| GET | `/events/rotation` | Get event rotation | `ScheduledEvents` | None |

## Endpoint Details

### GET /players/{playerTag}/battlelog

- Summary: Get log of recent battles for a player.
- Description: Get list of recent battle results for a player. NOTE: It may take up to 30 minutes for a new battle to appear in the battlelog.
- Parameters:
  - `playerTag` (path, string, required) - Tag of the player.
- Responses:
  - `200`: Successful response (schema: `BattleList`)
  - `400`: Client provided incorrect parameters for the request. (schema: `ClientError`)
  - `403`: Access denied, either because of missing/incorrect credentials or used API token does not grant access to the requested resource. (schema: `ClientError`)
  - `404`: Resource was not found. (schema: `ClientError`)
  - `429`: Request was throttled, because amount of requests was above the threshold defined for the used API token. (schema: `ClientError`)
  - `500`: Unknown error happened when handling the request. (schema: `ClientError`)
  - `503`: Service is temprorarily unavailable because of maintenance. (schema: `ClientError`)

### GET /players/{playerTag}

- Summary: Get player information
- Description: Get information about a single player by player tag. Player tags can be found either in game or by from clan member list.
- Parameters:
  - `playerTag` (path, string, required) - Tag of the player.
- Responses:
  - `200`: Successful response (schema: `Player`)
  - `400`: Client provided incorrect parameters for the request. (schema: `ClientError`)
  - `403`: Access denied, either because of missing/incorrect credentials or used API token does not grant access to the requested resource. (schema: `ClientError`)
  - `404`: Resource was not found. (schema: `ClientError`)
  - `429`: Request was throttled, because amount of requests was above the threshold defined for the used API token. (schema: `ClientError`)
  - `500`: Unknown error happened when handling the request. (schema: `ClientError`)
  - `503`: Service is temprorarily unavailable because of maintenance. (schema: `ClientError`)

### GET /clubs/{clubTag}/members

- Summary: List club members.
- Description: List club members.
- Parameters:
  - `clubTag` (path, string, required) - Tag of the club.
  - `before` (query, string, optional) - Return only items that occur before this marker. Before marker can be found from the response, inside the 'paging' property. Note that only after or before can be specified for a request, not both.
  - `after` (query, string, optional) - Return only items that occur after this marker. Before marker can be found from the response, inside the 'paging' property. Note that only after or before can be specified for a request, not both.
  - `limit` (query, integer, optional) - Limit the number of items returned in the response.
- Responses:
  - `200`: Successful response (schema: `ClubMemberList`)
  - `400`: Client provided incorrect parameters for the request. (schema: `ClientError`)
  - `403`: Access denied, either because of missing/incorrect credentials or used API token does not grant access to the requested resource. (schema: `ClientError`)
  - `404`: Resource was not found. (schema: `ClientError`)
  - `429`: Request was throttled, because amount of requests was above the threshold defined for the used API token. (schema: `ClientError`)
  - `500`: Unknown error happened when handling the request. (schema: `ClientError`)
  - `503`: Service is temprorarily unavailable because of maintenance. (schema: `ClientError`)

### GET /clubs/{clubTag}

- Summary: Get club information.
- Description: Get information about a single clan by club tag. Club tags can be found in game. Note that clan tags start with hash character '#' and that needs to be URL-encoded properly to work in URL, so for example clan tag '#2ABC' would become '%232ABC' in the URL.
- Parameters:
  - `clubTag` (path, string, required) - Tag of the club.
- Responses:
  - `200`: Successful response (schema: `Club`)
  - `400`: Client provided incorrect parameters for the request. (schema: `ClientError`)
  - `403`: Access denied, either because of missing/incorrect credentials or used API token does not grant access to the requested resource. (schema: `ClientError`)
  - `404`: Resource was not found. (schema: `ClientError`)
  - `429`: Request was throttled, because amount of requests was above the threshold defined for the used API token. (schema: `ClientError`)
  - `500`: Unknown error happened when handling the request. (schema: `ClientError`)
  - `503`: Service is temprorarily unavailable because of maintenance. (schema: `ClientError`)

### GET /rankings/{countryCode}/clubs

- Summary: Get club rankings for a country or global rankings.
- Description: Get club rankings for a country or global rankings.
- Parameters:
  - `countryCode` (path, string, required) - Two letter country code, or 'global' for global rankings.
  - `before` (query, string, optional) - Return only items that occur before this marker. Before marker can be found from the response, inside the 'paging' property. Note that only after or before can be specified for a request, not both.
  - `after` (query, string, optional) - Return only items that occur after this marker. Before marker can be found from the response, inside the 'paging' property. Note that only after or before can be specified for a request, not both.
  - `limit` (query, integer, optional) - Limit the number of items returned in the response.
- Responses:
  - `200`: Successful response (schema: `ClubRankingList`)
  - `400`: Client provided incorrect parameters for the request. (schema: `ClientError`)
  - `403`: Access denied, either because of missing/incorrect credentials or used API token does not grant access to the requested resource. (schema: `ClientError`)
  - `404`: Resource was not found. (schema: `ClientError`)
  - `429`: Request was throttled, because amount of requests was above the threshold defined for the used API token. (schema: `ClientError`)
  - `500`: Unknown error happened when handling the request. (schema: `ClientError`)
  - `503`: Service is temprorarily unavailable because of maintenance. (schema: `ClientError`)

### GET /rankings/{countryCode}/brawlers/{brawlerId}

- Summary: Get brawler rankings for a country or global rankings.
- Description: Get brawler rankings for a country or global rankings. Brawler identifiers can be found by using the /v1/brawlers API endpoint.
- Parameters:
  - `countryCode` (path, string, required) - Two letter country code, or 'global' for global rankings.
  - `brawlerId` (path, string, required) - Identifier of the brawler.
  - `before` (query, string, optional) - Return only items that occur before this marker. Before marker can be found from the response, inside the 'paging' property. Note that only after or before can be specified for a request, not both.
  - `after` (query, string, optional) - Return only items that occur after this marker. Before marker can be found from the response, inside the 'paging' property. Note that only after or before can be specified for a request, not both.
  - `limit` (query, integer, optional) - Limit the number of items returned in the response.
- Responses:
  - `200`: Successful response (schema: `PlayerRankingList`)
  - `400`: Client provided incorrect parameters for the request. (schema: `ClientError`)
  - `403`: Access denied, either because of missing/incorrect credentials or used API token does not grant access to the requested resource. (schema: `ClientError`)
  - `404`: Resource was not found. (schema: `ClientError`)
  - `429`: Request was throttled, because amount of requests was above the threshold defined for the used API token. (schema: `ClientError`)
  - `500`: Unknown error happened when handling the request. (schema: `ClientError`)
  - `503`: Service is temprorarily unavailable because of maintenance. (schema: `ClientError`)

### GET /rankings/{countryCode}/players

- Summary: Get player rankings for a country or global rankings.
- Description: Get player rankings for a country or global rankings.
- Parameters:
  - `countryCode` (path, string, required) - Two letter country code, or 'global' for global rankings.
  - `before` (query, string, optional) - Return only items that occur before this marker. Before marker can be found from the response, inside the 'paging' property. Note that only after or before can be specified for a request, not both.
  - `after` (query, string, optional) - Return only items that occur after this marker. Before marker can be found from the response, inside the 'paging' property. Note that only after or before can be specified for a request, not both.
  - `limit` (query, integer, optional) - Limit the number of items returned in the response.
- Responses:
  - `200`: Successful response (schema: `PlayerRankingList`)
  - `400`: Client provided incorrect parameters for the request. (schema: `ClientError`)
  - `403`: Access denied, either because of missing/incorrect credentials or used API token does not grant access to the requested resource. (schema: `ClientError`)
  - `404`: Resource was not found. (schema: `ClientError`)
  - `429`: Request was throttled, because amount of requests was above the threshold defined for the used API token. (schema: `ClientError`)
  - `500`: Unknown error happened when handling the request. (schema: `ClientError`)
  - `503`: Service is temprorarily unavailable because of maintenance. (schema: `ClientError`)

### GET /brawlers

- Summary: Get list of available brawlers.
- Description: Get list of available brawlers.
- Parameters:
  - `before` (query, string, optional) - Return only items that occur before this marker. Before marker can be found from the response, inside the 'paging' property. Note that only after or before can be specified for a request, not both.
  - `after` (query, string, optional) - Return only items that occur after this marker. Before marker can be found from the response, inside the 'paging' property. Note that only after or before can be specified for a request, not both.
  - `limit` (query, integer, optional) - Limit the number of items returned in the response.
- Responses:
  - `200`: Successful response (schema: `BrawlerList`)
  - `400`: Client provided incorrect parameters for the request. (schema: `ClientError`)
  - `403`: Access denied, either because of missing/incorrect credentials or used API token does not grant access to the requested resource. (schema: `ClientError`)
  - `404`: Resource was not found. (schema: `ClientError`)
  - `429`: Request was throttled, because amount of requests was above the threshold defined for the used API token. (schema: `ClientError`)
  - `500`: Unknown error happened when handling the request. (schema: `ClientError`)
  - `503`: Service is temprorarily unavailable because of maintenance. (schema: `ClientError`)

### GET /brawlers/{brawlerId}

- Summary: Get information about a brawler.
- Description: Get information about a brawler.
- Parameters:
  - `brawlerId` (path, string, required) - Identifier of the brawler.
- Responses:
  - `200`: Successful response (schema: `Brawler`)
  - `400`: Client provided incorrect parameters for the request. (schema: `ClientError`)
  - `403`: Access denied, either because of missing/incorrect credentials or used API token does not grant access to the requested resource. (schema: `ClientError`)
  - `404`: Resource was not found. (schema: `ClientError`)
  - `429`: Request was throttled, because amount of requests was above the threshold defined for the used API token. (schema: `ClientError`)
  - `500`: Unknown error happened when handling the request. (schema: `ClientError`)
  - `503`: Service is temprorarily unavailable because of maintenance. (schema: `ClientError`)

### GET /gamemodes

- Summary: Get list of all available game modes.
- Description: Get list of all available game modes.
- Parameters:
  - `before` (query, string, optional) - Return only items that occur before this marker. Before marker can be found from the response, inside the 'paging' property. Note that only after or before can be specified for a request, not both.
  - `after` (query, string, optional) - Return only items that occur after this marker. Before marker can be found from the response, inside the 'paging' property. Note that only after or before can be specified for a request, not both.
  - `limit` (query, integer, optional) - Limit the number of items returned in the response.
- Responses:
  - `200`: Successful response (schema: `EventTypeList`)
  - `400`: Client provided incorrect parameters for the request. (schema: `ClientError`)
  - `403`: Access denied, either because of missing/incorrect credentials or used API token does not grant access to the requested resource. (schema: `ClientError`)
  - `404`: Resource was not found. (schema: `ClientError`)
  - `429`: Request was throttled, because amount of requests was above the threshold defined for the used API token. (schema: `ClientError`)
  - `500`: Unknown error happened when handling the request. (schema: `ClientError`)
  - `503`: Service is temprorarily unavailable because of maintenance. (schema: `ClientError`)

### GET /events/rotation

- Summary: Get event rotation
- Description: Get event rotation for ongoing events.
- Parameters: None
- Responses:
  - `200`: Successful response (schema: `ScheduledEvents`)
  - `400`: Client provided incorrect parameters for the request. (schema: `ClientError`)
  - `403`: Access denied, either because of missing/incorrect credentials or used API token does not grant access to the requested resource. (schema: `ClientError`)
  - `404`: Resource was not found. (schema: `ClientError`)
  - `429`: Request was throttled, because amount of requests was above the threshold defined for the used API token. (schema: `ClientError`)
  - `500`: Unknown error happened when handling the request. (schema: `ClientError`)
  - `503`: Service is temprorarily unavailable because of maintenance. (schema: `ClientError`)

## Schema Inventory

Top-level model declarations parsed from the `Models` section.

- `PlayerRankingList`: `trophies: integer`, `club: PlayerRankingClub{`, `icon: PlayerIcon{`, `tag: string`, `name: string`, `rank: integer`, `nameColor: string`
- `PlayerRanking`: `trophies: integer`, `club: PlayerRankingClub{`, `icon: PlayerIcon{`, `tag: string`, `name: string`, `rank: integer`, `nameColor: string`
- `PlayerIcon`: `id: integer`
- `PlayerRankingClub`: `name: string`
- `ServiceVersion`: `major: integer`, `minor: integer`, `content: integer`
- `Brawler`: `gadgets: AccessoryList[Accessory{`, `name: JsonLocalizedName{`, `id: integer`, `starPowers: StarPowerList[StarPower{`, `hyperCharges: HyperChargeList[HyperCharge{`, `gears: GearStatList[GearStat{`
- `GearStatList`: `name: JsonLocalizedName{`, `id: integer`, `level: integer`
- `GearStat`: `name: JsonLocalizedName{`, `id: integer`, `level: integer`
- `JsonLocalizedName`: no top-level properties detected in the text export.
- `HyperChargeList`: `name: JsonLocalizedName{`, `id: integer`
- `HyperCharge`: `name: JsonLocalizedName{`, `id: integer`
- `StarPowerList`: `name: JsonLocalizedName{`, `id: integer`
- `StarPower`: `name: JsonLocalizedName{`, `id: integer`
- `AccessoryList`: `name: JsonLocalizedName{`, `id: integer`
- `Accessory`: `name: JsonLocalizedName{`, `id: integer`
- `BattleRegionList`: `id: integer`, `name: string`
- `BattleRegion`: `id: integer`, `name: string`
- `ClubRankingList`: `tag: string`, `name: string`, `trophies: integer`, `rank: integer`, `memberCount: integer`, `badgeId: integer`
- `ClubRanking`: `tag: string`, `name: string`, `trophies: integer`, `rank: integer`, `memberCount: integer`, `badgeId: integer`
- `RegisterMatchRequest`: `mode: string`, `players: RegisterMatchRequestPlayers[PlayerEntry{`, `locationId: integer`, `winsRequired: integer`, `gadgetsAllowed: boolean`, `bannedBrawlers: BannedBrawlerList[BannedBrawlerEntry{`, `buffiesDisabledForBrawlers: IntegerList[integer]`, `timerPreset: string`
- `Integer`: no top-level properties detected in the text export.
- `BannedBrawlerList`: `id: integer`, `side: integer`
- `BannedBrawlerEntry`: `id: integer`, `side: integer`
- `RegisterMatchRequestPlayers`: `tag: string`, `side: integer`
- `PlayerEntry`: `tag: string`, `side: integer`
- `RegisterMatchResponse`: `id: string`
- `MatchLocationList`: `id: integer`, `name: string`, `gameMode: string`
- `MatchLocation`: `id: integer`, `name: string`, `gameMode: string`
- `SetEsportsNotificationRequest`: `type: string`, `players: {`, `ttl: integer`
- `SetEsportsNotificationResponse`: `notification: SetEsportsNotificationRequest{`, `status: string`
- `Club`: `tag: string`, `name: string`, `description: string`, `trophies: integer`, `requiredTrophies: integer`, `members: ClubMemberList[ClubMember{`, `type: string`, `badgeId: integer`, `isFamilyFriendly: boolean`
- `ClubMemberList`: `icon: PlayerIcon{`, `tag: string`, `name: string`, `trophies: integer`, `role: string`, `nameColor: string`
- `ClubMember`: `icon: PlayerIcon{`, `tag: string`, `name: string`, `trophies: integer`, `role: string`, `nameColor: string`
- `ScheduledEvents`: `event: ScheduledEventLocation{`, `slotId: integer`, `startTime: string`, `endTime: string`
- `ScheduledEvent`: `event: ScheduledEventLocation{`, `slotId: integer`, `startTime: string`, `endTime: string`
- `ScheduledEventLocation`: `mode: string`, `modeId: integer`, `modifiers: EventModifierList[string`, `id: integer`, `map: JsonLocalizedName{`
- `EventModifier`: no top-level properties detected in the text export.
- `Player`: `club: PlayerClub{`, `3vs3Victories: integer`, `isQualifiedFromChampionshipChallenge: boolean`, `icon: PlayerIcon{`, `tag: string`, `name: string`, `trophies: integer`, `expLevel: integer`, `expPoints: integer`, `highestTrophies: integer`, `totalPrestigeLevel: integer`, `soloVictories: integer`, `duoVictories: integer`, `bestRoboRumbleTime: integer`, `bestTimeAsBigBrawler: integer`, `brawlers: BrawlerStatList[BrawlerStat{`, `nameColor: string`
- `BrawlerStatList`: `currentWinStreak: integer`, `gadgets: AccessoryList[Accessory{`, `starPowers: StarPowerList[StarPower{`, `hyperCharges: HyperChargeList[HyperCharge{`, `id: integer`, `rank: integer`, `trophies: integer`, `highestTrophies: integer`, `prestigeLevel: integer`, `power: integer`, `buffies: BrawlerBuffies{`, `gears: GearStatList[GearStat{`, `maxWinStreak: integer`, `name: JsonLocalizedName{`, `skin: Skin{`
- `BrawlerStat`: `currentWinStreak: integer`, `gadgets: AccessoryList[Accessory{`, `starPowers: StarPowerList[StarPower{`, `hyperCharges: HyperChargeList[HyperCharge{`, `id: integer`, `rank: integer`, `trophies: integer`, `highestTrophies: integer`, `prestigeLevel: integer`, `power: integer`, `buffies: BrawlerBuffies{`, `gears: GearStatList[GearStat{`, `maxWinStreak: integer`, `name: JsonLocalizedName{`, `skin: Skin{`
- `Skin`: `name: JsonLocalizedName{`, `id: integer`
- `BrawlerBuffies`: `gadget: boolean`, `starPower: boolean`, `hyperCharge: boolean`
- `PlayerClub`: `tag: string`, `name: string`
- `EventTypeList`: `name: JsonLocalizedName{`, `id: integer`
- `EventType`: `name: JsonLocalizedName{`, `id: integer`
- `Match`: `games: CompletedGameList[CompletedGame{`, `phase: string`, `initiativeSide: integer`, `round: integer`, `teams: MatchTeamList[MatchTeam{`, `terminationReason: string`, `players: PlayerMatchStatusList[PlayerMatchStatus{`, `state: string`, `id: string`
- `PlayerMatchStatusList`: `brawler: BrawlerInfo{`, `hasJoined: boolean`, `isOnline: boolean`, `isInBattle: boolean`, `isReady: boolean`, `tag: string`
- `PlayerMatchStatus`: `brawler: BrawlerInfo{`, `hasJoined: boolean`, `isOnline: boolean`, `isInBattle: boolean`, `isReady: boolean`, `tag: string`
- `BrawlerInfo`: `trophyChange: integer`, `starPower: StarPower{`, `trophies: integer`, `power: integer`, `gears: GearInfoList[GearInfo{`, `gadget: Accessory{`, `name: JsonLocalizedName{`, `id: integer`
- `GearInfoList`: `name: JsonLocalizedName{`, `id: integer`, `level: integer`
- `GearInfo`: `name: JsonLocalizedName{`, `id: integer`, `level: integer`
- `MatchTeamList`: `players: MatchTeamPlayerList[MatchTeamPlayer{`, `bans: BrawlerInfoList[BrawlerInfo{`, `side: integer`
- `MatchTeam`: `players: MatchTeamPlayerList[MatchTeamPlayer{`, `bans: BrawlerInfoList[BrawlerInfo{`, `side: integer`
- `BrawlerInfoList`: `trophyChange: integer`, `starPower: StarPower{`, `trophies: integer`, `power: integer`, `gears: GearInfoList[...]`, `gadget: Accessory{`, `name: JsonLocalizedName{`, `id: integer`
- `MatchTeamPlayerList`: `causedTermination: boolean`, `tag: string`, `isLeader: boolean`, `brawler: BrawlerInfo{`
- `MatchTeamPlayer`: `causedTermination: boolean`, `tag: string`, `isLeader: boolean`, `brawler: BrawlerInfo{`
- `CompletedGameList`: `teams: CompletedGameTeamList[CompletedGameTeam{`, `duration: integer`, `location: MatchLocation{`, `replayId: string`
- `CompletedGame`: `teams: CompletedGameTeamList[CompletedGameTeam{`, `duration: integer`, `location: MatchLocation{`, `replayId: string`
- `CompletedGameTeamList`: `score: integer`, `isWinner: boolean`, `siege: SiegeStats{...}`, `players: PlayerEntryCompletedGameList[PlayerEntryCompletedGame{`
- `CompletedGameTeam`: `score: integer`, `isWinner: boolean`, `siege: SiegeStats{`, `players: PlayerEntryCompletedGameList[PlayerEntryCompletedGame{`
- `PlayerEntryCompletedGameList`: `brawler: BrawlerInfo{`, `statistics: Stats{`, `tag: string`, `accountId: string`
- `PlayerEntryCompletedGame`: `brawler: BrawlerInfo{`, `statistics: Stats{`, `tag: string`, `accountId: string`
- `Stats`: `healingDone: integer`, `deaths: integer`, `damageDealt: integer`, `kills: integer`, `averageLatency: integer`, `damageReceived: integer`, `totalDamageToSafe: integer`, `totalDamageToPets: integer`, `siegeDamageToRobot: integer`, `siegeBoltsCollected: integer`, `brawlBallGoalsScored: integer`, `gemGrabGemsCollected: integer`, `gemGrabGemsLost: integer`, `bountyStarsGained: integer`, `bountyStarsLost: integer`, `superUsedCount: integer`, `gadgetUsedCount: integer`, `bountyPickedMiddleStar: boolean`, `matchEndKillStreak: integer`, `maxKillStreak: integer`, `hotZoneInsideZonePercentage: integer`, `healingDoneToSelf: integer`, `healingDoneToTeamMates: integer`, `objectivesRecovered: integer`, `objectivesStolen: integer`, `brawlBallShotsOnGoal: integer`, `brawlBallShotsSaved: integer`
- `SiegeStats`: `botDamageToBase: integer`, `botLevelByRound: {`
- `CancelMatchResponse`: `success: boolean`
- `BattleList`: `battle: BattleResult{`, `battleTime: string`, `event: Event{`
- `Battle`: `battle: BattleResult{`, `battleTime: string`, `event: Event{`
- `Event`: `mode: string`, `modeId: integer`, `id: integer`, `map: JsonLocalizedName{`
- `BattleResult`: no top-level properties detected in the text export.
- `BrawlerList`: `gadgets: AccessoryList[Accessory{`, `name: JsonLocalizedName{`, `id: integer`, `starPowers: StarPowerList[StarPower{`, `hyperCharges: HyperChargeList[HyperCharge{`, `gears: GearStatList[GearStat{`
- `ClientError`: `reason: string`, `message: string`, `type: string`, `detail: {`

## Observed Contract Notes

- All discovered operations are read-only (`GET`).
- `400`, `403`, `404`, `429`, `500`, and `503` share `ClientError` response shape.
- Several list responses expose `before` / `after` cursor parameters, implying cursor pagination semantics.
- Enum labels are present but enum values are not listed in this text export (`Array [N]` placeholders). Types should remain conservative (`string`) unless values are sourced elsewhere.
