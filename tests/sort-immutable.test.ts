import { describe, expect, it } from "vitest";

import { sortByNumber } from "../src/utils/sort.js";

describe("sort immutable", () => {
  it("returns a sorted copy without mutating the original array", () => {
    const input = [
      { id: 3 },
      { id: 1 },
      { id: 2 },
    ];

    const sorted = sortByNumber(input, (entry) => entry.id);

    expect(sorted.map((entry) => entry.id)).toEqual([1, 2, 3]);
    expect(input.map((entry) => entry.id)).toEqual([3, 1, 2]);
    expect(sorted).not.toBe(input);
  });

  it("returns deterministic results across repeated calls", () => {
    const input = [
      { id: 2 },
      { id: 1 },
      { id: 3 },
    ];

    const first = sortByNumber(input, (entry) => entry.id);
    const second = sortByNumber(input, (entry) => entry.id);

    expect(first).toEqual(second);
  });
});
