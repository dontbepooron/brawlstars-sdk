import { describe, expect, it } from "vitest";

import { LruTtlCache } from "../src/utils/lru-cache.js";

describe("lru cache", () => {
  it("stores and retrieves values", () => {
    const cache = new LruTtlCache<string, string>(2);

    cache.set("a", "A", 1000, 0);
    expect(cache.get("a", 1)).toBe("A");
  });

  it("expires entries by ttl", () => {
    const cache = new LruTtlCache<string, string>(2);

    cache.set("a", "A", 10, 0);
    expect(cache.get("a", 20)).toBeUndefined();
  });

  it("evicts oldest entry when max size is exceeded", () => {
    const cache = new LruTtlCache<string, string>(2);

    cache.set("a", "A", 1000, 0);
    cache.set("b", "B", 1000, 0);
    cache.set("c", "C", 1000, 0);

    expect(cache.get("a", 1)).toBeUndefined();
    expect(cache.get("b", 1)).toBe("B");
    expect(cache.get("c", 1)).toBe("C");
  });

  it("deletes entries with predicate", () => {
    const cache = new LruTtlCache<string, string>(3);

    cache.set("a", "A", 1000, 0);
    cache.set("b", "B", 1000, 0);
    const removed = cache.deleteWhere((key) => key === "a");

    expect(removed).toBe(1);
    expect(cache.size()).toBe(1);
  });
});
