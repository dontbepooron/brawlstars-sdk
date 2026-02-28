import { describe, expect, it } from "vitest";

describe("verify-api script", () => {
  it("reports no divergences for tracked core models", async () => {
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

    const result = module.verifyApi({ cwd: process.cwd() });

    expect(result.ok).toBe(true);
    expect(result.reportText).toContain("No divergences found.");
  });
});
