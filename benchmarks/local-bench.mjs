import { performance } from "node:perf_hooks";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { existsSync } from "node:fs";

const smoke = process.argv.includes("--smoke");
const distEntry = path.resolve(process.cwd(), "dist/index.js");

if (!existsSync(distEntry)) {
  throw new Error("Build output not found. Run `npm run build` first.");
}

const sdk = await import(pathToFileURL(distEntry).href);
const { BrawlStarsClient } = sdk;

/**
 * @param {number[]} samples
 */
function p95(samples) {
  if (samples.length === 0) {
    return 0;
  }
  const sorted = [...samples].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
  return sorted[index];
}

/**
 * @param {number[]} samples
 */
function avg(samples) {
  if (samples.length === 0) {
    return 0;
  }
  return samples.reduce((acc, value) => acc + value, 0) / samples.length;
}

function createResponse(tag) {
  return new Response(
    JSON.stringify({
      tag,
      name: "Player",
      nameColor: "0xffffffff",
      icon: { id: 1 },
      trophies: 1,
      highestTrophies: 1,
      totalPrestigeLevel: 0,
      expLevel: 1,
      expPoints: 1,
      soloVictories: 0,
      duoVictories: 0,
      bestRoboRumbleTime: 0,
      bestTimeAsBigBrawler: 0,
      isQualifiedFromChampionshipChallenge: false,
      brawlers: [],
      "3vs3Victories": 0,
    }),
    {
      status: 200,
      headers: { "content-type": "application/json" },
    },
  );
}

function createMockFetch() {
  return async (input) => {
    const url = String(input);
    const tag = url.split("/players/")[1]?.split("?")[0] ?? "%23UNKNOWN";
    return createResponse(decodeURIComponent(tag));
  };
}

async function runSequential(iterations, withCache) {
  const client = new BrawlStarsClient({
    token: "token",
    cache: withCache ? { ttlMs: 60_000 } : false,
    retries: 1,
    fetch: createMockFetch(),
  });

  const durations = [];
  const startedAt = performance.now();

  for (let i = 0; i < iterations; i += 1) {
    const t0 = performance.now();
    await client.players.get(withCache ? "#CACHE" : `#P${i}`);
    durations.push(performance.now() - t0);
  }

  const elapsedMs = performance.now() - startedAt;

  return {
    iterations,
    elapsedMs,
    throughputRps: (iterations / elapsedMs) * 1000,
    p95Ms: p95(durations),
    avgMs: avg(durations),
  };
}

async function runConcurrent(iterations, concurrency) {
  const client = new BrawlStarsClient({
    token: "token",
    concurrencyLimit: concurrency,
    retries: 1,
    fetch: createMockFetch(),
  });

  const durations = [];
  const startedAt = performance.now();
  const tasks = [];

  for (let i = 0; i < iterations; i += 1) {
    tasks.push((async () => {
      const t0 = performance.now();
      await client.players.get(`#B${i}`);
      durations.push(performance.now() - t0);
    })());
  }

  await Promise.all(tasks);
  const elapsedMs = performance.now() - startedAt;

  return {
    iterations,
    elapsedMs,
    throughputRps: (iterations / elapsedMs) * 1000,
    p95Ms: p95(durations),
    avgMs: avg(durations),
  };
}

const iterations = smoke ? 100 : 1000;

const singleGet = await runSequential(iterations, false);
const bulk = await runConcurrent(iterations, 8);
const cacheHit = await runSequential(iterations, true);

console.log("Benchmark results (simulated):");
console.log("single-get", singleGet);
console.log("bulk-get-concurrency-8", bulk);
console.log("single-get-cache-hit", cacheHit);
