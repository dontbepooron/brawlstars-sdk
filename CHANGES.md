# Update Log

## Quality 10 Upgrade

- Added validation modes: `off`, `warn` (default), and `strict`.
- Added strict `ResponseValidationError` metadata (`expectedSchema`, `actualPayload`).
- Improved rate-limit parsing (`Retry-After` numeric/date + x-ratelimit variants).
- Extended typed error metadata with response headers, retry metadata, and request metadata.
- Added `onRateLimit` hook.
- Added stable cache-key utility with volatile-header exclusion.
- Exported `encodeTag` from public API with configurable uppercasing.
- Added integration tests with mocked HTTP API scenarios (200/404/429).
- Added `verify:api` script and test to validate key model-field parity with API reference.
- Updated CI to run integration tests.
- Updated README with new configuration and error-handling guidance.
