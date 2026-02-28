import { describe, expect, it } from "vitest";

import { normalizeListResponse } from "../src/validation/list-response.js";

describe("normalizeListResponse", () => {
  const isStringEntry = (value: unknown): value is string => typeof value === "string";

  it("normalizes array payloads", () => {
    const normalized = normalizeListResponse(["a", "b"], isStringEntry);
    expect(normalized).toEqual({ items: ["a", "b"] });
  });

  it("normalizes object payloads with paging", () => {
    const normalized = normalizeListResponse(
      {
        items: ["a"],
        paging: {
          cursors: {
            before: "b",
            after: "a",
          },
        },
      },
      isStringEntry,
    );

    expect(normalized.items).toEqual(["a"]);
    expect(normalized.paging?.cursors?.after).toBe("a");
  });

  it("throws on invalid object payload", () => {
    expect(() => normalizeListResponse("invalid", isStringEntry)).toThrow(
      "Expected list response object or array.",
    );
  });

  it("throws when items are invalid", () => {
    expect(() =>
      normalizeListResponse(
        {
          items: [1, 2, 3],
        },
        isStringEntry,
      ),
    ).toThrow("Expected `items` array in list response.");
  });

  it("throws when paging is invalid", () => {
    expect(() =>
      normalizeListResponse(
        {
          items: ["x"],
          paging: {
            cursors: "invalid",
          },
        },
        isStringEntry,
      ),
    ).toThrow("Invalid `paging` object in list response.");
  });

  it("accepts paging object without cursors", () => {
    const normalized = normalizeListResponse(
      {
        items: ["x"],
        paging: {},
      },
      isStringEntry,
    );

    expect(normalized.items).toEqual(["x"]);
    expect(normalized.paging).toEqual({});
  });

  it("throws when paging is not an object", () => {
    expect(() =>
      normalizeListResponse(
        {
          items: ["x"],
          paging: "invalid",
        },
        isStringEntry,
      ),
    ).toThrow("Invalid `paging` object in list response.");
  });
});
