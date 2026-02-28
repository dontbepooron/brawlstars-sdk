import { describe, expect, it } from "vitest";

import { BrawlStarsClient, createPromClientAdapter } from "../src/index.js";
import { jsonResponse, makePlayer } from "./fixtures.js";

describe("observability", () => {
  it("emits lifecycle events", async () => {
    const events: string[] = [];

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      observability: {
        listeners: {
          requestStart: (event) => {
            events.push(`start:${event.endpoint}:${event.attempt}`);
          },
          requestEnd: (event) => {
            events.push(`end:${event.endpoint}:${event.statusCode}`);
          },
        },
      },
      fetch: async () => jsonResponse(makePlayer()),
    });

    await client.players.get("#PLAYER");

    expect(events).toEqual(["start:players.get:1", "end:players.get:200"]);
  });

  it("emits request error events", async () => {
    const events: string[] = [];

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      observability: {
        listeners: {
          requestError: (event) => {
            events.push(`${event.endpoint}:${event.error.name}:${event.willRetry}`);
          },
        },
      },
      fetch: async () => {
        throw new Error("down");
      },
    });

    await expect(client.players.get("#PLAYER")).rejects.toThrow();

    expect(events).toEqual(["players.get:NetworkError:false"]);
  });

  it("supports prom-client compatible adapters", async () => {
    const started: Array<Record<string, string | number>> = [];
    const completed: Array<Record<string, string | number>> = [];
    const failed: Array<Record<string, string | number>> = [];
    const durations: Array<{ labels: Record<string, string | number>; value: number }> = [];

    const adapter = createPromClientAdapter({
      requestsStarted: {
        inc(labels): void {
          started.push(labels ?? {});
        },
      },
      requestsCompleted: {
        inc(labels): void {
          completed.push(labels ?? {});
        },
      },
      requestsFailed: {
        inc(labels): void {
          failed.push(labels ?? {});
        },
      },
      requestDurationMs: {
        observe(labels, value): void {
          durations.push({ labels, value });
        },
      },
    });

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      observability: {
        metrics: adapter,
      },
      fetch: async () => jsonResponse(makePlayer()),
    });

    await client.players.get("#PLAYER");

    expect(started.length).toBe(1);
    expect(completed.length).toBe(1);
    expect(failed.length).toBe(0);
    expect(durations.length).toBe(1);
  });

  it("records failures in prom-client compatible adapters", async () => {
    const failed: Array<Record<string, string | number>> = [];

    const adapter = createPromClientAdapter({
      requestsFailed: {
        inc(labels): void {
          failed.push(labels ?? {});
        },
      },
    });

    const client = new BrawlStarsClient({
      token: "token",
      retries: 1,
      observability: {
        metrics: adapter,
      },
      fetch: async () => {
        throw new Error("network down");
      },
    });

    await expect(client.players.get("#PLAYER")).rejects.toThrow();

    expect(failed).toHaveLength(1);
    expect(failed[0]?.errorName).toBe("NetworkError");
  });
});
