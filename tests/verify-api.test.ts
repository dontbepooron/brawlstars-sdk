import path from "node:path";

import { describe, expect, it } from "vitest";

describe("verify-api script", () => {
  it("reports no divergences for tracked core models with explicit doc path", async () => {
    const scriptPath = "../scripts/verify-api.mjs";
    const fixtureDocPath = path.resolve(process.cwd(), "tests/fixtures/Brawl Stars API.fixture.txt");
    const module = (await import(scriptPath)) as {
      verifyApi: (options: {
        cwd?: string;
        warnOnly?: boolean;
        explicitDocPath?: string;
      }) => {
        ok: boolean;
        reportText: string;
      };
    };

    const result = module.verifyApi({ cwd: process.cwd(), explicitDocPath: fixtureDocPath });

    expect(result.ok).toBe(true);
    expect(result.reportText).toContain("No divergences found.");
  });

  it("returns a failure report when the doc path cannot be resolved", async () => {
    const scriptPath = "../scripts/verify-api.mjs";
    const module = (await import(scriptPath)) as {
      verifyApi: (options: {
        cwd?: string;
        warnOnly?: boolean;
        explicitDocPath?: string;
      }) => {
        ok: boolean;
        reportText: string;
      };
    };

    const result = module.verifyApi({
      cwd: process.cwd(),
      explicitDocPath: path.resolve(process.cwd(), "tests/fixtures/does-not-exist.txt"),
    });

    expect(result.ok).toBe(false);
    expect(result.reportText).toContain("Unable to locate");
  });
});
