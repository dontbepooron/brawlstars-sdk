import { describe, expect, it } from "vitest";

import { Semaphore } from "../src/utils/semaphore.js";

describe("semaphore", () => {
  it("limits concurrent acquisitions", async () => {
    const semaphore = new Semaphore(1);
    const order: string[] = [];

    const releaseOne = await semaphore.acquire();

    const task = (async () => {
      const releaseTwo = await semaphore.acquire();
      order.push("second-enter");
      releaseTwo();
    })();

    order.push("first-enter");
    releaseOne();

    await task;

    expect(order).toEqual(["first-enter", "second-enter"]);
  });

  it("validates capacity", () => {
    expect(() => new Semaphore(0)).toThrow("Semaphore capacity must be a positive integer.");
  });
});
