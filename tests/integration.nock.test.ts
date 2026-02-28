import http from "node:http";
import https from "node:https";
import { Buffer } from "node:buffer";

import nock from "nock";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  ApiError,
  BrawlStarsClient,
  RateLimitError,
  ResponseValidationError,
} from "../src/index.js";
import {
  makeBrawler,
  makeClub,
  makePlayer,
  makePlayerRanking,
} from "./fixtures.js";

function createNodeFetch(): typeof fetch {
  return async (input, init) => {
    const url = new URL(String(input));
    const transport = url.protocol === "https:" ? https : http;
    const headers = new Headers(init?.headers);

    return await new Promise<Response>((resolve, reject) => {
      const request = transport.request(
        {
          method: init?.method ?? "GET",
          hostname: url.hostname,
          port: url.port || undefined,
          path: `${url.pathname}${url.search}`,
          headers: Object.fromEntries(headers.entries()),
        },
        (response) => {
          const chunks: Buffer[] = [];
          response.on("data", (chunk: Buffer | string) => {
            chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
          });
          response.on("end", () => {
            const responseHeaders = new Headers();
            for (const [name, value] of Object.entries(response.headers)) {
              if (value === undefined) {
                continue;
              }

              if (Array.isArray(value)) {
                responseHeaders.set(name, value.join(", "));
                continue;
              }

              responseHeaders.set(name, value);
            }

            resolve(
              new Response(Buffer.concat(chunks), {
                status: response.statusCode ?? 500,
                headers: responseHeaders,
              }),
            );
          });
        },
      );

      request.on("error", reject);

      if (init?.signal) {
        if (init.signal.aborted) {
          request.destroy(new Error("aborted"));
        } else {
          init.signal.addEventListener(
            "abort",
            () => {
              request.destroy(new Error("aborted"));
            },
            { once: true },
          );
        }
      }

      request.end();
    });
  };
}

describe("integration (nock)", () => {
  beforeEach(() => {
    nock.disableNetConnect();
  });

  afterEach(() => {
    nock.cleanAll();
    nock.enableNetConnect();
  });

  it("fetches player profile over mocked HTTP transport", async () => {
    nock("https://api.brawlstars.com")
      .get("/v1/players/%232ABC")
      .reply(200, makePlayer({ tag: "#2ABC" }));

    const client = new BrawlStarsClient({
      token: "token",
      fetch: createNodeFetch(),
      validation: "strict",
      retries: 1,
    });

    const player = await client.players.get("#2abc");
    expect(player.tag).toBe("#2ABC");
  });

  it("propagates typed ApiError metadata for 404 responses", async () => {
    nock("https://api.brawlstars.com")
      .get("/v1/players/%232ABC")
      .reply(404, { reason: "notFound" }, { "x-request-id": "req-404" });

    const client = new BrawlStarsClient({
      token: "token",
      fetch: createNodeFetch(),
      retries: 1,
    });

    let thrown: ApiError | undefined;
    try {
      await client.players.get("#2abc");
    } catch (error) {
      thrown = error as ApiError;
    }

    expect(thrown).toBeInstanceOf(ApiError);
    expect(thrown?.statusCode).toBe(404);
    expect(thrown?.headers["x-request-id"]).toBe("req-404");
    expect(thrown?.request?.url).toContain("/players/%232ABC");
  });

  it("retries after 429 and succeeds", async () => {
    nock("https://api.brawlstars.com")
      .get("/v1/players/%232ABC")
      .reply(429, { reason: "ratelimit" }, { "Retry-After": "0" })
      .get("/v1/players/%232ABC")
      .reply(200, makePlayer({ tag: "#2ABC" }));

    const client = new BrawlStarsClient({
      token: "token",
      fetch: createNodeFetch(),
      validation: "strict",
      retries: {
        maxAttempts: 2,
        baseDelayMs: 0,
        maxDelayMs: 0,
        backoffFactor: 1,
        jitter: "none",
        retryableStatusCodes: [429],
      },
    });

    const player = await client.players.get("#2ABC");
    expect(player.name).toBe("Player");
  });

  it("throws RateLimitError with retryAfter metadata when retries are exhausted", async () => {
    const retryDate = new Date(Date.now() + 10_000).toUTCString();
    nock("https://api.brawlstars.com")
      .get("/v1/players/%232ABC")
      .reply(429, { reason: "ratelimit" }, { "Retry-After": retryDate });

    const client = new BrawlStarsClient({
      token: "token",
      fetch: createNodeFetch(),
      retries: 1,
    });

    await expect(client.players.get("#2ABC")).rejects.toBeInstanceOf(RateLimitError);
  });

  it("supports clubs, brawlers, and rankings endpoints over mocked HTTP transport", async () => {
    nock("https://api.brawlstars.com")
      .get("/v1/clubs/%232CLUB")
      .reply(200, makeClub({ tag: "#2CLUB" }))
      .get("/v1/brawlers")
      .reply(200, [makeBrawler()])
      .get("/v1/rankings/global/players")
      .query({ limit: "1" })
      .reply(200, [makePlayerRanking()]);

    const client = new BrawlStarsClient({
      token: "token",
      fetch: createNodeFetch(),
      validation: "strict",
      retries: 1,
    });

    const club = await client.clubs.get("#2CLUB");
    const brawlers = await client.brawlers.list();
    const rankings = await client.rankings.getPlayers("global", { limit: 1 });

    expect(club.tag).toBe("#2CLUB");
    expect(brawlers.items.length).toBe(1);
    expect(rankings.items.length).toBe(1);
  });

  it("throws ResponseValidationError in strict mode for malformed payload", async () => {
    nock("https://api.brawlstars.com")
      .get("/v1/players/%232ABC")
      .reply(200, { invalid: true });

    const client = new BrawlStarsClient({
      token: "token",
      fetch: createNodeFetch(),
      validation: "strict",
      retries: 1,
    });

    await expect(client.players.get("#2ABC")).rejects.toBeInstanceOf(ResponseValidationError);
  });

  it("uses cache for idempotent GET responses when enabled", async () => {
    nock("https://api.brawlstars.com")
      .get("/v1/players/%232ABC")
      .once()
      .reply(200, makePlayer({ tag: "#2ABC" }));

    const client = new BrawlStarsClient({
      token: "token",
      fetch: createNodeFetch(),
      validation: "strict",
      retries: 1,
      cache: true,
    });

    const first = await client.players.get("#2ABC");
    const second = await client.players.get("#2ABC");

    expect(first.tag).toBe("#2ABC");
    expect(second.tag).toBe("#2ABC");
  });
});
