# Validation Modes

The SDK validates response payloads against runtime guards for each endpoint.

## Modes

- `off`
  - Runtime validation is skipped.
  - Fastest mode.
  - Invalid payloads are returned as-is.

- `warn` (default)
  - Runtime validation is executed.
  - If validation fails, the SDK calls `logger.warn(...)`.
  - The raw payload is returned (no exception).

- `strict`
  - Runtime validation is executed.
  - If validation fails, the SDK throws `ResponseValidationError`.
  - Error metadata includes `expectedSchema` and `actualPayload`.

## Global Configuration

```ts
const client = new BrawlStarsClient({
  token: process.env.BRAWLSTARS_API_TOKEN!,
  validation: "warn",
});
```

## Per-Request Override

```ts
await client.players.get("#2ABC", {
  validation: "strict",
});
```

## Recommendation

- Use `warn` in production for resilience to temporary schema drift.
- Use `strict` in high-assurance workflows where payload correctness is mandatory.
- Use `off` only when latency is critical and response validation is handled elsewhere.
