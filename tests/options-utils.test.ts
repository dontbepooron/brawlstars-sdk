import { describe, expect, it } from "vitest";

import { resolvePaginatedArgs } from "../src/utils/options.js";

describe("resolvePaginatedArgs", () => {
  it("supports new unified options shape", () => {
    const resolved = resolvePaginatedArgs({
      after: "cursor",
      limit: 10,
      timeoutMs: 100,
      cache: false,
      validation: "strict",
    });

    expect(resolved.query).toEqual({ after: "cursor", before: undefined, limit: 10 });
    expect(resolved.requestOptions?.timeoutMs).toBe(100);
    expect(resolved.requestOptions?.cache).toBe(false);
    expect(resolved.requestOptions?.validation).toBe("strict");
  });

  it("supports legacy query + opts signature", () => {
    const resolved = resolvePaginatedArgs(
      { before: "cursor" },
      { timeoutMs: 50 },
    );

    expect(resolved.query).toEqual({ before: "cursor" });
    expect(resolved.requestOptions?.timeoutMs).toBe(50);
  });
});
