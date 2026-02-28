# Benchmarks

Benchmarks are generated locally using `benchmarks/local-bench.mjs` with a simulated fetch transport.

## Run

```bash
npm run bench:local
```

Quick smoke benchmark:

```bash
npm run bench:smoke
```

## Scenarios

- `single-get`: sequential player fetch.
- `bulk-get-concurrency-8`: batched player fetch with concurrency cap 8.
- `single-get-cache-hit`: repeated same request with cache enabled.

## Targets

- p95 latency < 200ms for simulated local responses.
- Stable throughput growth between `single-get` and `bulk-get-concurrency-8`.
- Near-zero p95 latency for cache-hit scenario.

## Latest Local Reference (simulated)

- `single-get`: p95 ~ 2ms
- `bulk-get-concurrency-8`: p95 ~ 4ms
- `single-get-cache-hit`: p95 ~ 0.5ms

Numbers vary by machine and runtime; compare trends, not absolute values.
