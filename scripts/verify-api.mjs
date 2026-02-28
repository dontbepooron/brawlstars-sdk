#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

function normalizeFieldName(fieldName) {
  return fieldName.trim();
}

function parseDocModels(documentText) {
  const lines = documentText.split(/\r?\n/u);
  const modelsStartIndex = lines.findIndex((line) => line.trim() === "Models");
  if (modelsStartIndex < 0) {
    return new Map();
  }

  const models = new Map();
  for (let index = modelsStartIndex + 1; index < lines.length; index += 1) {
    const line = lines[index]?.trim() ?? "";
    if (!line) {
      continue;
    }

    const modelMatch = line.match(/^([A-Za-z][A-Za-z0-9]*)(?:\[[^\{\]]*)?\{?$/u);
    if (!modelMatch) {
      continue;
    }

    const modelName = modelMatch[1];
    const fieldSet = models.get(modelName) ?? new Set();

    let depth = (line.match(/\{/gu) ?? []).length - (line.match(/\}/gu) ?? []).length;
    if (depth <= 0) {
      models.set(modelName, fieldSet);
      continue;
    }

    for (index += 1; index < lines.length; index += 1) {
      const nestedLine = lines[index] ?? "";
      const trimmed = nestedLine.trim();

      if (depth === 1) {
        const fieldMatch = trimmed.match(/^([A-Za-z0-9][A-Za-z0-9]*)\s+/u);
        if (fieldMatch && fieldMatch[1] !== "Enum:" && fieldMatch[1] !== "Array") {
          fieldSet.add(normalizeFieldName(fieldMatch[1]));
        }
      }

      const opens = (nestedLine.match(/\{/gu) ?? []).length;
      const closes = (nestedLine.match(/\}/gu) ?? []).length;
      depth += opens - closes;

      if (depth <= 0) {
        break;
      }
    }

    models.set(modelName, fieldSet);
  }

  return models;
}

function parseTsInterfaces(sourceCode) {
  const interfaces = new Map();
  const interfaceRegex = /export\s+interface\s+([A-Za-z][A-Za-z0-9]*)\s*\{/gu;

  let match = interfaceRegex.exec(sourceCode);
  while (match) {
    const interfaceName = match[1];
    const fieldSet = new Set();
    let depth = 1;

    const blockStart = match.index + match[0].length;
    const lines = sourceCode.slice(blockStart).split(/\r?\n/u);

    for (const line of lines) {
      const trimmed = line.trim();

      if (depth === 1) {
        const fieldMatch = trimmed.match(/^['"]?([A-Za-z0-9][A-Za-z0-9]*)['"]?\??\s*:/u);
        if (fieldMatch) {
          fieldSet.add(normalizeFieldName(fieldMatch[1]));
        }
      }

      const opens = (line.match(/\{/gu) ?? []).length;
      const closes = (line.match(/\}/gu) ?? []).length;
      depth += opens - closes;

      if (depth <= 0) {
        break;
      }
    }

    interfaces.set(interfaceName, fieldSet);
    match = interfaceRegex.exec(sourceCode);
  }

  return interfaces;
}

function sortArray(values) {
  return [...values].sort((left, right) => left.localeCompare(right));
}

function compareModels(docModels, tsInterfaces, allModels) {
  const docNames = new Set(docModels.keys());
  const interfaceNames = new Set(tsInterfaces.keys());

  const matched = [];
  const missingInTs = [];
  const extraInTs = [];

  const namesToCompare = allModels
    ? sortArray([...interfaceNames].filter((name) => docNames.has(name)))
    : ["Player", "Club", "Brawler", "ClubRanking", "PlayerRanking"]
      .filter((name) => docNames.has(name) && interfaceNames.has(name));

  for (const modelName of namesToCompare) {
    matched.push(modelName);

    const docFields = docModels.get(modelName) ?? new Set();
    const tsFields = tsInterfaces.get(modelName) ?? new Set();

    for (const fieldName of docFields) {
      if (!tsFields.has(fieldName)) {
        missingInTs.push(`${modelName}.${fieldName}`);
      }
    }

    for (const fieldName of tsFields) {
      if (!docFields.has(fieldName)) {
        extraInTs.push(`${modelName}.${fieldName}`);
      }
    }
  }

  return {
    matched: sortArray(matched),
    missingInTs: sortArray(missingInTs),
    extraInTs: sortArray(extraInTs),
  };
}

const DEFAULT_DOC_PATH = "api-spec.txt";
const RELATIVE_DOC_CANDIDATES = [
  DEFAULT_DOC_PATH,
  "../api-spec.txt",
  "tests/fixtures/api-spec.fixture.txt",
];

function dedupe(values) {
  return [...new Set(values)];
}

function resolveDocPath(cwd, explicitDocPath) {
  const explicitPath = explicitDocPath ? path.resolve(cwd, explicitDocPath) : undefined;
  const resolvedDefaults = RELATIVE_DOC_CANDIDATES.map((candidate) => path.resolve(cwd, candidate));
  const canFallbackFromExplicit =
    explicitPath !== undefined && path.basename(explicitPath).toLowerCase() === "api-spec.txt";
  const candidates = explicitPath
    ? dedupe(canFallbackFromExplicit ? [explicitPath, ...resolvedDefaults] : [explicitPath])
    : resolvedDefaults;

  for (const candidate of candidates) {
    if (!fs.existsSync(candidate)) {
      continue;
    }

    return {
      docPath: candidate,
      explicitPath,
      usedFallback:
        explicitPath !== undefined && candidate !== explicitPath,
      usedFixture:
        candidate === path.resolve(cwd, "tests/fixtures/api-spec.fixture.txt"),
    };
  }

  return {
    docPath: undefined,
    explicitPath,
    usedFallback: false,
    usedFixture: false,
  };
}

export function verifyApi({
  cwd = process.cwd(),
  warnOnly = false,
  explicitDocPath,
  allModels = false,
  skipIfMissingDoc = false,
} = {}) {
  const errors = [];
  const warnings = [];
  const resolved = resolveDocPath(cwd, explicitDocPath);
  const { docPath } = resolved;

  if (!docPath) {
    const unresolvedDocPath = explicitDocPath
      ? path.resolve(cwd, explicitDocPath)
      : path.resolve(cwd, DEFAULT_DOC_PATH);
    if (skipIfMissingDoc) {
      warnings.push(
        `API verification skipped: documentation file not found at "${unresolvedDocPath}".`,
      );
      return {
        ok: true,
        skipped: true,
        docPath: unresolvedDocPath,
        missingInTs: [],
        extraInTs: [],
        matched: [],
        errors,
        warnings,
        divergenceCount: 0,
      };
    }

    return {
      ok: false,
      skipped: false,
      docPath: explicitDocPath ? path.resolve(cwd, explicitDocPath) : null,
      missingInTs: [],
      extraInTs: [],
      matched: [],
      errors: ["Unable to locate `api-spec.txt` for verification."],
      warnings,
      divergenceCount: 1,
    };
  }

  if (resolved.usedFallback && resolved.explicitPath) {
    warnings.push(
      `API verification fallback: requested doc "${resolved.explicitPath}" was not found, using "${path.relative(cwd, docPath)}".`,
    );
  } else if (!explicitDocPath && resolved.usedFixture) {
    warnings.push(
      `API verification fallback: "${DEFAULT_DOC_PATH}" not found, using "${path.relative(cwd, docPath)}".`,
    );
  }

  let docModels;
  let tsInterfaces;

  try {
    const apiDoc = fs.readFileSync(docPath, "utf8");
    docModels = parseDocModels(apiDoc);
  } catch (error) {
    errors.push(`Failed to parse API document: ${(error).message}`);
    docModels = new Map();
  }

  try {
    const typesPath = path.resolve(cwd, "src/types/api.ts");
    const tsTypes = fs.readFileSync(typesPath, "utf8");
    tsInterfaces = parseTsInterfaces(tsTypes);
  } catch (error) {
    errors.push(`Failed to parse TypeScript types: ${(error).message}`);
    tsInterfaces = new Map();
  }

  const comparison = compareModels(docModels, tsInterfaces, allModels);
  const divergenceCount = comparison.missingInTs.length + comparison.extraInTs.length;

  return {
    ok: errors.length === 0 && (divergenceCount === 0 || warnOnly),
    skipped: false,
    docPath: path.relative(cwd, docPath),
    missingInTs: comparison.missingInTs,
    extraInTs: comparison.extraInTs,
    matched: comparison.matched,
    errors,
    warnings,
    divergenceCount,
  };
}

function parseCliArgs(argv) {
  const args = argv.slice(2);
  let warnOnly = false;
  let allModels = false;
  let skipIfMissingDoc = false;
  let explicitDocPath;
  let outputPath;
  let positionalDocPath;

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (arg === "--warn") {
      warnOnly = true;
      continue;
    }

    if (arg === "--all-models") {
      allModels = true;
      continue;
    }

    if (arg === "--skip-missing-doc") {
      skipIfMissingDoc = true;
      continue;
    }

    if (arg === "--doc") {
      explicitDocPath = args[index + 1];
      index += 1;
      continue;
    }

    if (arg === "--output") {
      outputPath = args[index + 1];
      index += 1;
      continue;
    }

    if (arg.startsWith("--")) {
      continue;
    }

    if (!positionalDocPath) {
      positionalDocPath = arg;
    }
  }

  return {
    warnOnly,
    allModels,
    skipIfMissingDoc,
    explicitDocPath: explicitDocPath ?? positionalDocPath,
    outputPath,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { warnOnly, allModels, skipIfMissingDoc, explicitDocPath, outputPath } = parseCliArgs(process.argv);
  const result = verifyApi({
    warnOnly,
    allModels,
    skipIfMissingDoc,
    explicitDocPath,
  });

  const printable = JSON.stringify(
    {
      missingInTs: result.missingInTs,
      extraInTs: result.extraInTs,
      matched: result.matched,
      errors: result.errors,
      warnings: result.warnings,
      skipped: result.skipped,
      docPath: result.docPath,
      divergenceCount: result.divergenceCount,
    },
    null,
    2,
  );

  const resolvedOutputPath = path.resolve(process.cwd(), outputPath ?? "reports/verify-api.json");
  fs.mkdirSync(path.dirname(resolvedOutputPath), { recursive: true });
  fs.writeFileSync(resolvedOutputPath, `${printable}\n`, "utf8");

  for (const warning of result.warnings) {
    console.warn(warning);
  }

  process.stdout.write(`${printable}\n`);
  process.exit(result.ok ? 0 : 1);
}
