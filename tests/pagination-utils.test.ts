import { describe, expect, it } from "vitest";

import { normalizeCursorPaginationQuery } from "../src/utils/pagination.js";

describe("pagination util", () => {
  it("returns undefined when no query is provided", () => {
    expect(normalizeCursorPaginationQuery(undefined)).toBeUndefined();
  });

  it("accepts valid cursor query", () => {
    expect(normalizeCursorPaginationQuery({ after: "cursor", limit: 10 })).toEqual({
      after: "cursor",
      limit: 10,
    });
  });

  it("throws when both before and after are provided", () => {
    expect(() => normalizeCursorPaginationQuery({ before: "a", after: "b" })).toThrow(
      "Only one of `before` or `after` can be provided.",
    );
  });

  it("throws on invalid limit", () => {
    expect(() => normalizeCursorPaginationQuery({ limit: 0 })).toThrow(
      "`limit` must be a positive integer when provided.",
    );
  });
});
