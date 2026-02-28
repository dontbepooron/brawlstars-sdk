import { describe, expect, it } from "vitest";

import {
  BrawlStarsClient,
} from "../src/index.js";
import { jsonResponse } from "./fixtures.js";

describe("error handling", () => {
  it("throws TimeoutError when request times out", async () => {
    const client = new BrawlStarsClient({
      token: "token",
      timeoutMs: 5,
      retries: 1,
      fetch: async (_input, init) => {
        const signal = init?.signal;

        return await new Promise<Response>((_resolve, reject) => {
          signal?.addEventListener("abort", () => {
            reject(new DOMException("Aborted", "AbortError"));
          });
        });
      },
    });

    await expect(client.players.get("#PLAYER")).rejects.toMatchObject({
      name: "TimeoutError",
      endpoint: "players.get",
      method: "GET",
    });
  });

  it("throws NetworkError when fetch fails", async () => {
    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      fetch: async () => {
        throw new Error("socket closed");
      },
    });

    await expect(client.players.get("#PLAYER")).rejects.toMatchObject({
      name: "NetworkError",
      endpoint: "players.get",
      method: "GET",
    });
  });

  it("throws ClientError for non-retryable API responses", async () => {
    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      fetch: async () => jsonResponse({ reason: "notFound" }, { status: 404 }),
    });

    await expect(client.players.get("#PLAYER")).rejects.toMatchObject({
      name: "ClientError",
      statusCode: 404,
      endpoint: "players.get",
    });
  });

  it("throws ValidationError when payload schema does not match", async () => {
    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      fetch: async () => jsonResponse({ invalid: true }, { status: 200 }),
    });

    await expect(client.players.get("#PLAYER")).rejects.toMatchObject({
      name: "ValidationError",
      endpoint: "players.get",
      method: "GET",
      statusCode: 200,
      responseBody: { invalid: true },
    });
  });

  it("does not retry when caller aborts the request", async () => {
    let attempts = 0;
    const controller = new AbortController();

    const client = new BrawlStarsClient({
      token: "token",
      retries: 3,
      fetch: async (_input, init) => {
        attempts += 1;
        init?.signal?.throwIfAborted();
        throw new Error("should not happen");
      },
    });

    controller.abort(new Error("aborted"));

    await expect(
      client.players.get("#PLAYER", { signal: controller.signal }),
    ).rejects.toMatchObject({ name: "NetworkError" });
    expect(attempts).toBe(1);
  });
});
