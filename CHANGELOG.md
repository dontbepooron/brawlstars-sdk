# Changelog

All notable changes to this project are documented in this file.

## [0.3.0] - 2026-02-28

### Added

- Validation modes: `off`, `warn` (default), `strict`.
- `onRateLimit` hook with retry metadata.
- Public export: `encodeTag` and `EncodeTagOptions`.
- Integration test suite with mocked HTTP API scenarios (`test:integration`).
- API parity script: `npm run verify:api`.
- `CHANGES.md` update log.
- Security scanner script: `npm run scan:secrets`.
- Verification report output: `npm run verify:api:report` (`reports/verify-api.json`).

### Changed

- Strict validation now throws `ResponseValidationError` with `expectedSchema` and `actualPayload`.
- Validation `warn` mode now uses configurable `logger.warn`.
- Error metadata now includes `headers`, `retryAfter` (seconds), and `request` metadata.
- Retry logic now consumes normalized `Retry-After` and `x-ratelimit-*` header variants.
- Cache key generation now uses stable `method|path|sortedQuery|bodyHash|whitelistedHeaders`.
- Cache-key whitelist is configurable through `cacheKeyHeaders`.
- CI now runs integration tests in addition to unit tests.
- CI and release workflows now use `npm ci`.

## [0.2.0] - 2026-02-28

### Added

- Amélioration: corrections critiques et durcissement complet du SDK.
- `ClientError` and `ValidationError` error classes with unified metadata fields (`body`, `requestId`, `retryAfterMs`).
- Observability module with `requestStart`, `requestEnd`, `requestError` events.
- Optional `prom-client` compatible adapter helper (`createPromClientAdapter`).
- Endpoint-level cache invalidation (`invalidateCache(endpoint?)`).
- Coverage gates via Vitest (`>= 90%` thresholds).
- Coverage plugin `@vitest/coverage-v8` and thresholded runtime coverage reports.
- Benchmark tooling (`benchmarks/local-bench.mjs`, `bench:local`, `bench:smoke`).
- Consumer test for built package import (`tests/consumer.test.ts`).
- Added targeted tests for validators, response parsers, list normalization, encoding, retry/rate-limit, cache and observability metadata.
- Architecture, security, audit and benchmark documentation.
- Release workflow (`.github/workflows/release.yml`) and Dependabot config.
- `types/index.d.ts` public type entry.

### Changed

- Retry strategy now supports explicit jitter modes (`jitter: "full" | "none"`).
- Default retry base delay is now `100ms` with `maxAttempts: 4`.
- Rate-limit handling distinguishes route-scoped and global throttling windows.
- Concurrency slots are now reserved only during active fetch attempts, so route-scoped waits do not block unrelated routes.
- Preferred paginated signatures are now `opts?` with backward-compatible legacy overloads.
- CI now runs lint, typecheck, tests, coverage, build, consumer test and benchmark smoke.
- README rewritten with migration guide, architecture rationale and release policy.

### Kept for Compatibility

- `ResponseValidationError` remains exported as an alias-compatible class.
- Legacy paginated method signatures (`query?, options?`) continue to work.

## [0.1.0] - 2026-02-27

### Added

- Initial TypeScript wrapper for all discovered Brawl Stars API endpoints.
- Strict public typings and normalized list response model.
- `BrawlStarsClient` with endpoint groups: players, clubs, rankings, brawlers, gamemodes, events.
- Resilience layer: timeout, retry with jitter, adaptive rate-limit handling, concurrency pool.
- Optional in-memory LRU cache with request and endpoint overrides.
- Hook system: `beforeRequest`, `afterResponse`, `onError`.
- Typed error classes with structured metadata.
- Optional runtime response validation.
- Unit tests for retries, throttling, cache, parsing, hooks, and error behavior.
- API discovery parser script and generated documentation (`docs/API_DISCOVERY.md`).
- ESM + CJS packaging, CI workflow, and examples.
