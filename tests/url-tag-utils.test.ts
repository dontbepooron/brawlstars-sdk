import { describe, expect, it } from "vitest";

import { encodeTag } from "../src/utils/tag.js";
import { buildUrl } from "../src/utils/url.js";

describe("url and tag utils", () => {
  it("encodes tags", () => {
    expect(encodeTag("2abc")).toBe("%232ABC");
    expect(encodeTag("#2abc")).toBe("%232ABC");
    expect(encodeTag(" 2a bc ", { uppercase: false })).toBe("%232abc");
  });

  it("builds URLs with query params", () => {
    const url = buildUrl("https://api.brawlstars.com/v1", "/players/%232ABC", {
      after: "cursor",
      limit: 10,
    });

    expect(url).toContain("/players/%232ABC");
    expect(url.endsWith("?after=cursor&limit=10")).toBe(true);
  });
});
