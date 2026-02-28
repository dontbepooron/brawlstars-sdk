import { describe, expect, it } from "vitest";

import { encodeTag } from "../src/index.js";

describe("encodeTag", () => {
  it("trims spaces and uppercases by default", () => {
    expect(encodeTag(" 2abc ")).toBe("%232ABC");
  });

  it("adds # prefix when missing", () => {
    expect(encodeTag("2xyz")).toBe("%232XYZ");
  });

  it("preserves case when uppercase is disabled", () => {
    expect(encodeTag("2AbC", { uppercase: false })).toBe("%232AbC");
  });

  it("encodes special characters in the tag", () => {
    expect(encodeTag("#2A BC/+")).toBe("%232ABC%2F%2B");
  });
});
