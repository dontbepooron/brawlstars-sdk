# Architecture

## Goals

- Minimal public API with strict static typing.
- Production-ready request pipeline (timeouts, retries, throttling, concurrency, cache).
- Zero mandatory runtime dependencies.
- Clear extension points through hooks and observability adapters.

## Module Layout

- `src/client`: public client and factory.
- `src/resources`: endpoint groups mapped to API domains.
- `src/internal/http-client.ts`: transport core (retry, backoff, rate-limit, timeout, cache, observability).
- `src/internal/response-parsers.ts`: endpoint-specific parse/validation contracts.
- `src/validation`: runtime guards and list normalization.
- `src/errors`: typed error hierarchy.
- `src/observability`: event dispatcher + optional metrics adapter helpers.
- `src/types`: public contract types and method option types.

## Request Flow

1. Resource method builds path/query and calls `HttpClient.request`.
2. `HttpClient` resolves request-level overrides (timeout, retry, cache, hooks).
3. Rate-limit hold checked (`global` and route-specific windows).
4. Concurrency slot acquired through semaphore for the active fetch attempt.
5. Request attempt emits observability `requestStart` and `beforeRequest` hooks.
6. Fetch executes with abort timeout and optional caller signal.
7. Response triggers observability `requestEnd` and `afterResponse` hooks.
8. Status and headers are evaluated for retries/rate-limit updates.
9. Success path parses and validates response payload according to validation mode (`off`/`warn`/`strict`), then optionally caches.
10. Error path emits observability `requestError` and `onError` hooks, emits `onRateLimit` for 429 responses, then retries or throws typed errors.

## Design Notes

- Response validation defaults to `warn` to keep production-safe behavior without hard-failing on schema drift.
- Cursor list endpoints are normalized to `{ items, paging? }` regardless of payload source shape.
- Request/response headers sent to hooks are sanitized to avoid leaking authorization data.
- Cache keys use `method|path|sortedQuery|bodyHash|whitelistedHeaders` and ignore volatile headers.
- Cache stores successful GET responses only and never stores error responses.

## Compatibility

- Node 18+ supported by default (`globalThis.fetch`).
- Edge-compatible where Fetch API and AbortController are available.
- Custom fetch implementations can be injected (`undici`, platform fetch wrappers).
