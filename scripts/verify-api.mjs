#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const MODELS = [
  { docModel: "Player", tsInterface: "Player" },
  { docModel: "Club", tsInterface: "Club" },
  { docModel: "Brawler", tsInterface: "Brawler" },
  { docModel: "ClubRanking", tsInterface: "ClubRanking" },
  { docModel: "PlayerRanking", tsInterface: "PlayerRanking" },
];

function collectDocFields(documentText, modelName) {
  const marker = `${modelName}{`;
  const allLines = documentText.split(/\r?\n/u);
  const markerLineIndex = allLines.findIndex((line) => line.trim() === marker);
  if (markerLineIndex < 0) {
    return [];
  }

  const lines = allLines.slice(markerLineIndex);
  let depth = 0;
  const fields = new Set();
  let started = false;

  for (const line of lines) {
    if (!started) {
      if (line.includes(marker)) {
        started = true;
        depth = 1;
      }
      continue;
    }

    if (depth === 1) {
      const trimmed = line.trim();
      const fieldMatch = trimmed.match(/^([A-Za-z0-9][A-Za-z0-9]*)\s+/u);
      if (fieldMatch && fieldMatch[1] !== "Enum:" && fieldMatch[1] !== "Array") {
        fields.add(fieldMatch[1]);
      }
    }

    const opens = (line.match(/\{/gu) ?? []).length;
    const closes = (line.match(/\}/gu) ?? []).length;
    depth += opens - closes;

    if (depth <= 0) {
      break;
    }
  }

  return [...fields].sort((left, right) => left.localeCompare(right));
}

function collectTsInterfaceFields(sourceCode, interfaceName) {
  const interfaceRegex = new RegExp(`export\\s+interface\\s+${interfaceName}\\s*\\{`, "u");
  const match = interfaceRegex.exec(sourceCode);
  if (!match || match.index === undefined) {
    return [];
  }

  const start = match.index + match[0].length;
  const rest = sourceCode.slice(start);
  const lines = rest.split(/\r?\n/u);
  let depth = 1;
  const fields = new Set();

  for (const line of lines) {
    if (depth === 1) {
      const trimmed = line.trim();
      const fieldMatch = trimmed.match(/^['"]?([A-Za-z0-9][A-Za-z0-9]*)['"]?\??\s*:/u);
      if (fieldMatch) {
        fields.add(fieldMatch[1]);
      }
    }

    const opens = (line.match(/\{/gu) ?? []).length;
    const closes = (line.match(/\}/gu) ?? []).length;
    depth += opens - closes;

    if (depth <= 0) {
      break;
    }
  }

  return [...fields].sort((left, right) => left.localeCompare(right));
}

function resolveDocPath(cwd, explicitDocPath) {
  const candidates = explicitDocPath
    ? [path.resolve(cwd, explicitDocPath)]
    : [
      path.resolve(cwd, "Brawl Stars API.txt"),
      path.resolve(cwd, "../Brawl Stars API.txt"),
    ];

  return candidates.find((candidate) => fs.existsSync(candidate));
}

export function verifyApi({
  cwd = process.cwd(),
  warnOnly = false,
  explicitDocPath,
} = {}) {
  const docPath = resolveDocPath(cwd, explicitDocPath);
  if (!docPath) {
    return {
      ok: false,
      docPath: explicitDocPath ? path.resolve(cwd, explicitDocPath) : null,
      missingInTs: [],
      extraInTs: [],
      byModel: [],
      divergenceCount: 1,
      error: "Unable to locate `Brawl Stars API.txt` for verification.",
    };
  }

  const apiDoc = fs.readFileSync(docPath, "utf8");
  const typesPath = path.resolve(cwd, "src/types/api.ts");
  const tsTypes = fs.readFileSync(typesPath, "utf8");

  const byModel = MODELS.map((model) => {
    const docFields = collectDocFields(apiDoc, model.docModel);
    const tsFields = collectTsInterfaceFields(tsTypes, model.tsInterface);

    const docSet = new Set(docFields);
    const tsSet = new Set(tsFields);

    const missingInTs = docFields.filter((field) => !tsSet.has(field));
    const extraInTs = tsFields.filter((field) => !docSet.has(field));

    return {
      model: model.docModel,
      missingInTs,
      extraInTs,
    };
  });

  const missingInTs = byModel.flatMap((entry) => entry.missingInTs.map((field) => `${entry.model}.${field}`));
  const extraInTs = byModel.flatMap((entry) => entry.extraInTs.map((field) => `${entry.model}.${field}`));
  const divergenceCount = missingInTs.length + extraInTs.length;

  return {
    ok: divergenceCount === 0 || warnOnly,
    docPath: path.relative(cwd, docPath),
    missingInTs,
    extraInTs,
    byModel,
    divergenceCount,
  };
}

function parseCliArgs(argv) {
  const args = argv.slice(2);
  let warnOnly = false;
  let explicitDocPath;
  let outputPath;
  let positionalDocPath;

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--warn") {
      warnOnly = true;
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
    explicitDocPath: explicitDocPath ?? positionalDocPath,
    outputPath,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { warnOnly, explicitDocPath, outputPath } = parseCliArgs(process.argv);
  const result = verifyApi({
    warnOnly,
    explicitDocPath,
  });

  const printable = JSON.stringify(
    {
      missingInTs: result.missingInTs,
      extraInTs: result.extraInTs,
      byModel: result.byModel,
      docPath: result.docPath,
      divergenceCount: result.divergenceCount,
      error: result.error,
    },
    null,
    2,
  );

  if (outputPath) {
    const resolvedOutputPath = path.resolve(process.cwd(), outputPath);
    fs.mkdirSync(path.dirname(resolvedOutputPath), { recursive: true });
    fs.writeFileSync(resolvedOutputPath, `${printable}\n`, "utf8");
  }

  process.stdout.write(`${printable}\n`);
  process.exit(result.ok ? 0 : 1);
}
