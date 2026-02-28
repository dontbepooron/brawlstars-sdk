# Brawl Stars TypeScript SDK

Production-ready TypeScript wrapper for the official Brawl Stars API.

## Install

```bash
npm install @dontbepooron/brawlstars-client
```

## Quickstart

```ts
import { BrawlStarsClient } from "@dontbepooron/brawlstars-client";
const client = new BrawlStarsClient({ token: process.env.BRAWL_STARS_TOKEN! });
const player = await client.players.get("#2ABC");
```

## Core Usage

```ts
import { BrawlStarsClient } from "@dontbepooron/brawlstars-client";

const client = new BrawlStarsClient({ token: process.env.BRAWL_STARS_TOKEN! });

const player = await client.players.get("#2ABC");
const club = await client.clubs.get("#2XYZ");
const brawlers = await client.brawlers.list({ limit: 25 });
```

## Tag Utility

`encodeTag` is exported for direct use:

```ts
import { encodeTag } from "@dontbepooron/brawlstars-client";

encodeTag(" 2ab c "); // %232ABC
encodeTag(" 2AbC ", { uppercase: false }); // %232AbC
```

Behavior:
- removes whitespace
- prefixes `#` if missing
- uppercases by default
- applies `encodeURIComponent`

## Configuration

```ts
new BrawlStarsClient({
  token: string,
  baseUrl?: string,
  timeoutMs?: number,
  retries?: number | Partial<RetryOptions>,
  concurrencyLimit?: number,
  cache?: boolean | CacheOptions,
  validation?: "off" | "warn" | "strict",
  hooks?: ClientHooks,
  observability?: ObservabilityOptions,
  fetch?: typeof fetch,
});
```

### Validation Modes

- `off`: no runtime validation (fastest)
- `warn` (default): validates responses; on mismatch logs warning and returns raw payload
- `strict`: validates responses and throws `ResponseValidationError` on mismatch

Per-request overrides:

```ts
await client.players.get("#2ABC", {
  timeoutMs: 8_000,
  cache: false,
  validation: "strict",
});
```

## Errors, Rate Limit, and Retries

All request failures throw typed errors (`ApiError`, `RateLimitError`, `TimeoutError`, `NetworkError`, `ResponseValidationError`).

Error metadata includes:
- `statusCode`
- `headers`
- `body`
- `retryAfter` (seconds, when calculable)
- `request` (`method`, `url`, request options)

Example:

```ts
try {
  await client.players.get("#2ABC");
} catch (error) {
  if (error instanceof Error && "retryAfter" in error) {
    const retryAfter = (error as { retryAfter?: number | null }).retryAfter;
    if (retryAfter) {
      console.error(`Retry after ${retryAfter}s`);
    }
  }
}
```

Retries use exponential backoff + jitter and respect `Retry-After` when present.

## Hooks

```ts
const client = new BrawlStarsClient({
  token,
  hooks: {
    onRateLimit: (ctx) => {
      // ctx.retryAfter is in seconds
      console.warn("Rate-limited", ctx.retryAfter);
    },
    onError: (ctx) => {
      console.error(ctx.error.name, ctx.error.statusCode);
    },
  },
});
```

## Cache

- caches successful `GET` responses only
- never caches error responses
- cache key is stable: method + URL + sorted query + whitelisted headers only
- volatile headers (e.g. `x-request-id`, `date`, `traceparent`) do not affect key

```ts
client.invalidateCache("players.get");
client.clearCache();
```

## Scripts

```bash
npm run lint
npm run typecheck
npm test
npm run test:integration
npm run test:coverage
npm run verify:api
npm run build
npm run pack:check
```

`verify:api` compares key TypeScript models against the provided API reference file (`Brawl Stars API.txt`).

## CI

GitHub Actions runs:
- lint
- typecheck
- unit tests
- integration tests (mocked)
- coverage
- build

## Contributing

1. Run `npm install`
2. Run `npm run validate`
3. Open PR with tests and documentation updates

## Architecture

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

## Security

See [docs/SECURITY.md](./docs/SECURITY.md).
