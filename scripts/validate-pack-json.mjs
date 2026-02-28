#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const inputPath = process.argv[2];
const content = inputPath
  ? fs.readFileSync(path.resolve(inputPath), "utf8")
  : fs.readFileSync(0, "utf8");

if (content.trim().length === 0) {
  throw new Error("npm pack did not produce JSON output. Run `npm run build` first.");
}

let parsed;
try {
  parsed = JSON.parse(content);
} catch {
  throw new Error("Unable to parse npm pack JSON output.");
}

if (!Array.isArray(parsed) || parsed.length === 0) {
  throw new Error("Unexpected npm pack JSON output.");
}

const entry = parsed[0];
if (!entry || !Array.isArray(entry.files)) {
  throw new Error("Missing file metadata in npm pack output.");
}

const packedFiles = entry.files.map((file) => file.path);

const requiredFiles = [
  "dist/index.js",
  "dist/index.cjs",
  "dist/index.d.ts",
  "types/index.d.ts",
  "README.md",
  "CHANGELOG.md",
  "LICENSE",
];

for (const required of requiredFiles) {
  if (!packedFiles.includes(required)) {
    throw new Error(`Required packed file is missing: ${required}`);
  }
}

const forbiddenPrefixes = ["src/", "tests/", "examples/", "docs/", "benchmarks/"];
for (const file of packedFiles) {
  for (const forbiddenPrefix of forbiddenPrefixes) {
    if (file.startsWith(forbiddenPrefix)) {
      throw new Error(`Forbidden packed file detected: ${file}`);
    }
  }

  const lower = file.toLowerCase();
  if (lower === ".env" || lower.startsWith(".env.")) {
    throw new Error(`Forbidden secret file detected in package: ${file}`);
  }
}

console.log("Pack validation passed.");
