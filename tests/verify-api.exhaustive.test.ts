import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

describe("verify-api exhaustive", () => {
  it("returns no divergences in --all-models mode", async () => {
    const scriptPath = "../scripts/verify-api.mjs";
    const cwd = process.cwd();
    const preferredDocPath = path.resolve(cwd, "api-spec.txt");
    const fixtureDocPath = path.resolve(cwd, "tests/fixtures/api-spec.fixture.txt");
    const docPath = fs.existsSync(preferredDocPath) ? preferredDocPath : fixtureDocPath;

    const module = (await import(scriptPath)) as {
      verifyApi: (options: {
        cwd?: string;
        explicitDocPath?: string;
        allModels?: boolean;
      }) => {
        ok: boolean;
        missingInTs: string[];
        extraInTs: string[];
        errors: string[];
      };
    };

    const result = module.verifyApi({
      cwd,
      explicitDocPath: docPath,
      allModels: true,
    });

    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.missingInTs).toEqual([]);
    expect(result.extraInTs).toEqual([]);
  });
});
