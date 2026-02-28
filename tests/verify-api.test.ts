import path from "node:path";
import fs from "node:fs";

import { describe, expect, it } from "vitest";

describe("verify-api script", () => {
  it("reports no divergences for tracked core models with explicit doc path", async () => {
    const scriptPath = "../scripts/verify-api.mjs";
    const fixtureDocPath = path.resolve(process.cwd(), "tests/fixtures/api-spec.fixture.txt");
    const module = (await import(scriptPath)) as {
      verifyApi: (options: {
        cwd?: string;
        warnOnly?: boolean;
        explicitDocPath?: string;
        allModels?: boolean;
      }) => {
        ok: boolean;
        missingInTs: string[];
        extraInTs: string[];
        divergenceCount: number;
      };
    };

    const result = module.verifyApi({ cwd: process.cwd(), explicitDocPath: fixtureDocPath });

    expect(result.ok).toBe(true);
    expect(result.divergenceCount).toBe(0);
    expect(result.missingInTs).toEqual([]);
    expect(result.extraInTs).toEqual([]);
  });

  it("falls back to fixture when explicit api-spec path is missing", async () => {
    const scriptPath = "../scripts/verify-api.mjs";
    const module = (await import(scriptPath)) as {
      verifyApi: (options: {
        cwd?: string;
        warnOnly?: boolean;
        explicitDocPath?: string;
        allModels?: boolean;
      }) => {
        ok: boolean;
        missingInTs: string[];
        extraInTs: string[];
        matched: string[];
        errors: string[];
        warnings: string[];
        docPath: string | null;
      };
    };

    const result = module.verifyApi({
      cwd: process.cwd(),
      explicitDocPath: "./api-spec.txt",
      allModels: true,
    });

    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.missingInTs).toEqual([]);
    expect(result.extraInTs).toEqual([]);
    expect(result.matched.length).toBeGreaterThan(0);
    expect(result.docPath).toBe("tests/fixtures/api-spec.fixture.txt");
    expect(result.warnings.some((warning) => warning.includes("fallback"))).toBe(true);
  });

  it("returns a failure report when the doc path cannot be resolved", async () => {
    const scriptPath = "../scripts/verify-api.mjs";
    const module = (await import(scriptPath)) as {
      verifyApi: (options: {
        cwd?: string;
        warnOnly?: boolean;
        explicitDocPath?: string;
        allModels?: boolean;
      }) => {
        ok: boolean;
        errors: string[];
      };
    };

    const result = module.verifyApi({
      cwd: process.cwd(),
      explicitDocPath: path.resolve(process.cwd(), "tests/fixtures/does-not-exist.txt"),
    });

    expect(result.ok).toBe(false);
    expect(result.errors.join(" ")).toContain("Unable to locate");
  });

  it("writes JSON output file with empty divergence arrays", async () => {
    const scriptPath = "../scripts/verify-api.mjs";
    const fixtureDocPath = path.resolve(process.cwd(), "tests/fixtures/api-spec.fixture.txt");
    const outputPath = path.resolve(process.cwd(), "tests/.tmp/verify-api.fixture.json");
    const module = (await import(scriptPath)) as {
      verifyApi: (options: {
        cwd?: string;
        warnOnly?: boolean;
        explicitDocPath?: string;
        allModels?: boolean;
      }) => {
        missingInTs: string[];
        extraInTs: string[];
        divergenceCount: number;
        matched: string[];
        errors: string[];
      };
    };

    const result = module.verifyApi({
      cwd: process.cwd(),
      explicitDocPath: fixtureDocPath,
      allModels: true,
    });
    const payload = JSON.stringify(
      {
        missingInTs: result.missingInTs,
        extraInTs: result.extraInTs,
        matched: result.matched,
        errors: result.errors,
        divergenceCount: result.divergenceCount,
      },
      null,
      2,
    );
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, `${payload}\n`, "utf8");

    const saved = JSON.parse(fs.readFileSync(outputPath, "utf8")) as {
      missingInTs: string[];
      extraInTs: string[];
      matched: string[];
      errors: string[];
      divergenceCount: number;
    };

    expect(saved.missingInTs).toEqual([]);
    expect(saved.extraInTs).toEqual([]);
    expect(saved.errors).toEqual([]);
    expect(saved.matched.length).toBeGreaterThanOrEqual(0);
    expect(saved.divergenceCount).toBe(0);

    fs.rmSync(outputPath, { force: true });
    fs.rmSync(path.dirname(outputPath), { recursive: true, force: true });
  });
});
