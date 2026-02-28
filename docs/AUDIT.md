# Audit

Date: 2026-02-28

## Baseline Issues Found

- `http-client` used centered jitter and did not expose rate-limit scope separation (global vs route).
- Error model lacked a dedicated `ClientError` and unified `body` field.
- Public paginated methods favored `query?, options?` signatures instead of a simpler `opts?`-first DX pattern.
- Cache invalidation existed only as global clear; no targeted per-endpoint invalidation.
- No first-class observability event module for instrumentation and metrics adapters.
- Coverage gates and benchmark tooling were missing.
- Security/release/architecture documentation and dependency update automation were incomplete.

## Actions Applied

- Added explicit validation modes (`off`/`warn`/`strict`) with default `warn`.
- Added strict `ResponseValidationError` metadata (`expectedSchema`, `actualPayload`).
- Added `onRateLimit` callback hook for 429 handling.
- Added robust `Retry-After` and `x-ratelimit-*` variant parsing.
- Added deterministic cache-key utility that ignores volatile headers.
- Added `encodeTag` public export with configurable uppercasing.
- Added integration mocks and API verification script (`verify:api`).
- Reworked retries to exponential backoff + full jitter support (`jitter: "full" | "none"`).
- Added global/route-aware rate-limit hold logic and scope parsing from headers.
- Moved semaphore acquisition to per-attempt fetch execution so route-level waits do not block unrelated endpoints.
- Added `ClientError` and `ValidationError` (with compatibility alias for `ResponseValidationError`).
- Unified error metadata (`endpoint`, `method`, `statusCode`, `body`, `retryAfterMs`, `requestId`).
- Added observability events (`requestStart`, `requestEnd`, `requestError`) and metrics adapter support.
- Added cache invalidation by endpoint (`invalidateCache(endpoint?)`).
- Added modern overloads for paginated endpoints (`opts?`) while retaining legacy signatures.
- Added utility and observability tests and a built-package consumer test.
- Added coverage configuration with hard thresholds and benchmark scripts.
- Added architecture, security, release and dependency-management documentation/workflows.
