# Update Log

## Quality 10 Upgrade

- Added validation modes: `off`, `warn` (default), and `strict`.
- Added strict `ResponseValidationError` metadata (`expectedSchema`, `actualPayload`).
- Improved rate-limit parsing (`Retry-After` numeric/date + x-ratelimit variants).
- Extended typed error metadata with response headers, retry metadata, and request metadata.
- Added `onRateLimit` hook.
- Added stable cache-key utility with volatile-header exclusion.
- Added cache-key body hashing and path-based key composition.
- Added configurable cache-key header whitelist (`cacheKeyHeaders`).
- Exported `encodeTag` from public API with configurable uppercasing.
- Added integration tests with mocked HTTP API scenarios (200/404/429).
- Added `verify:api` fixture-based test and support for `--doc`/positional path.
- Added JSON report output for `verify-api` in `reports/verify-api.json`.
- Added repository secret scan script for CI (`scripts/scan-secrets.sh`).
- Updated CI to run integration tests.
- Updated README with new configuration and error-handling guidance.
