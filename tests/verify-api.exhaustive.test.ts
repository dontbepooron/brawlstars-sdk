import { describe, expect, it } from "vitest";

describe("verify-api exhaustive", () => {
  it("returns no divergences in --all-models mode", async () => {
    const scriptPath = "../scripts/verify-api.mjs";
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
      cwd: process.cwd(),
      explicitDocPath: "./api-spec.txt",
      allModels: true,
    });

    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.missingInTs).toEqual([]);
    expect(result.extraInTs).toEqual([]);
  });
});
