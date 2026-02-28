# Brawl Stars TypeScript SDK

Strict, production-ready TypeScript SDK for the official Brawl Stars API.

## Install

```bash
npm install @dontbepooron/brawlstars-client
```

## Quickstart (2 lines)

```ts
import { BrawlStarsClient } from "@dontbepooron/brawlstars-client";
const client = new BrawlStarsClient({ token: process.env.BRAWL_STARS_TOKEN! });
const player = await client.players.get("#PLAYER_TAG");
```

See [examples/quickstart.min.ts](./examples/quickstart.min.ts).

## Why this SDK

- Minimal API surface focused on autocompletion and strict types.
- Typed request pipeline with retries, backoff, rate-limit handling and timeouts.
- Runtime response validation enabled by default.
- Zero mandatory runtime dependencies.
- ESM + CJS + declaration files for direct npm publishing.

## Public API

```ts
const client = new BrawlStarsClient({ token });

client.players.get(tag, opts?)
client.players.getBattleLog(tag, opts?)

client.clubs.get(tag, opts?)
client.clubs.getMembers(tag, opts?)

client.rankings.getClubs(countryCode, opts?)
client.rankings.getPlayers(countryCode, opts?)
client.rankings.getBrawlers(countryCode, brawlerId, opts?)

client.brawlers.list(opts?)
client.brawlers.get(brawlerId, opts?)

client.gamemodes.list(opts?)
client.events.getRotation(opts?)
```

Legacy signatures with `query?, options?` are still supported for paginated methods.

## Full Example

```ts
import { BrawlStarsClient } from "@dontbepooron/brawlstars-client";

const client = new BrawlStarsClient({
  token: process.env.BRAWL_STARS_TOKEN!,
  timeoutMs: 12_000,
  retries: {
    maxAttempts: 4,
    baseDelayMs: 100,
    maxDelayMs: 8_000,
    backoffFactor: 2,
    jitter: "full",
    retryableStatusCodes: [429, 500, 502, 503, 504],
  },
  cache: {
    ttlMs: 30_000,
    endpointTtlMs: {
      "clubs.getMembers": 10_000,
    },
  },
});

const members = await client.clubs.getMembers("#CLUB_TAG", { limit: 25 });
```

## Configuration

```ts
new BrawlStarsClient({
  token: string,
  baseUrl?: string,
  timeoutMs?: number,
  retries?: number | Partial<RetryOptions>,
  concurrencyLimit?: number,
  cache?: boolean | CacheOptions,
  validateResponses?: boolean,
  hooks?: ClientHooks,
  observability?: ObservabilityOptions,
  fetch?: typeof fetch,
});
```

### Per-request overrides

```ts
await client.players.get("#TAG", {
  timeoutMs: 5000,
  retries: 2,
  cache: false,
  validateResponse: true,
});
```

## Error Model

Typed errors exported by the SDK:

- `ApiError`
- `ClientError`
- `RateLimitError`
- `TimeoutError`
- `NetworkError`
- `ValidationError`

Each error exposes: `endpoint`, `method`, `statusCode?`, `body?`, `retryAfterMs?`, `requestId?`.

## Validation Strategy

- Runtime validation is on by default (`validateResponses: true`).
- Endpoint parsers validate both object payloads and list payload normalization.
- You can disable globally (`validateResponses: false`) or per request (`validateResponse: false`).

## Observability

Two extension mechanisms:

1. Request hooks (`beforeRequest`, `afterResponse`, `onError`)
2. Observability events (`requestStart`, `requestEnd`, `requestError`)

Optional metrics adapter helper:

```ts
import { createPromClientAdapter } from "@dontbepooron/brawlstars-client";
```

No token is exposed in hook/observer headers.

## Caching

- Optional in-memory LRU cache for successful GET responses.
- Global and endpoint TTL controls.
- Cache key shape: `method|url|sortedQuery|relevantHeaders` (never includes `Authorization`).
- Manual invalidation:

```ts
client.invalidateCache("players.get");
client.clearCache();
```

## Performance & Benchmarks

Benchmark script:

```bash
npm run bench:local
```

Smoke run:

```bash
npm run bench:smoke
```

See [docs/BENCHMARKS.md](./docs/BENCHMARKS.md) for scenarios, targets and reference numbers.

## Tag Encoding

- `playerTag` and `clubTag` are normalized and encoded automatically.
- Example: `#2ABC` becomes `%232ABC` in request paths.

## Architecture

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

## Migration Guide

### From `0.1.x` to `0.2.x`

- Retry option `jitterRatio` is replaced by `jitter: "full" | "none"`.
- Preferred paginated method style is now `opts?` (single object).
- `ValidationError` is introduced; `ResponseValidationError` remains as compatibility alias.
- `invalidateCache(endpoint?)` is added for endpoint-level invalidation.

## API Contract Discovery

- Parsed endpoint and schema inventory: [docs/API_DISCOVERY.md](./docs/API_DISCOVERY.md)
- Current audit: [docs/AUDIT.md](./docs/AUDIT.md)

## Security

See [docs/SECURITY.md](./docs/SECURITY.md).

## Development

```bash
npm install
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run build
npm run test:consumer
npm run bench:smoke
npm run pack:check
```

Live integration tests are optional and only run when `BRAWLSTARS_TOKEN` and `BRAWLSTARS_PLAYER_TAG` are set.

## Release Workflow

- CI: lint, typecheck, test, coverage, build, consumer test, benchmark smoke.
- Manual publish workflow: `.github/workflows/release.yml`.
- Requires `NPM_TOKEN` repository secret.

## Dependency Rationale

Runtime dependencies: none.

Dev dependencies:

- `typescript`, `tsup`: build and declaration generation.
- `vitest`, `@vitest/coverage-v8`: fast unit testing + V8 coverage reports.
- `eslint`, `@typescript-eslint/*`, `prettier`: static quality.
- `@types/node`: Node typings.

## Stability Policy

- Public class: `BrawlStarsClient`
- Public factory: `createBrawlStarsClient`
- Public types exported via package root and `types/index.d.ts`
- Backward compatibility for legacy paginated signatures is maintained in this release line.
