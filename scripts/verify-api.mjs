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

export function verifyApi({
  cwd = process.cwd(),
  warnOnly = false,
  explicitDocPath,
} = {}) {
  const docCandidates = explicitDocPath
    ? [path.resolve(cwd, explicitDocPath)]
    : [
      path.resolve(cwd, "Brawl Stars API.txt"),
      path.resolve(cwd, "../Brawl Stars API.txt"),
    ];

  const docPath = docCandidates.find((candidate) => fs.existsSync(candidate));
  if (!docPath) {
    return {
      ok: false,
      reportText: "Unable to locate `Brawl Stars API.txt` for verification.",
      divergenceCount: 1,
    };
  }

  const apiDoc = fs.readFileSync(docPath, "utf8");
  const typesPath = path.resolve(cwd, "src/types/api.ts");
  const tsTypes = fs.readFileSync(typesPath, "utf8");

  const report = MODELS.map((model) => {
    const docFields = collectDocFields(apiDoc, model.docModel);
    const tsFields = collectTsInterfaceFields(tsTypes, model.tsInterface);

    const docSet = new Set(docFields);
    const tsSet = new Set(tsFields);

    const missingInTs = docFields.filter((field) => !tsSet.has(field));
    const missingInDoc = tsFields.filter((field) => !docSet.has(field));

    return {
      model: model.docModel,
      missingInTs,
      missingInDoc,
    };
  });

  let divergenceCount = 0;
  const lines = [`API verification report (${path.relative(cwd, docPath)}):`];
  for (const entry of report) {
    const entryDivergences = entry.missingInTs.length + entry.missingInDoc.length;
    divergenceCount += entryDivergences;
    lines.push(`- ${entry.model}`);
    lines.push(
      `  missing in TS: ${entry.missingInTs.length > 0 ? entry.missingInTs.join(", ") : "none"}`,
    );
    lines.push(
      `  missing in doc: ${entry.missingInDoc.length > 0 ? entry.missingInDoc.join(", ") : "none"}`,
    );
  }

  if (divergenceCount === 0) {
    lines.push("No divergences found.");
  } else {
    lines.push(`Detected ${divergenceCount} field divergences between API doc and TypeScript models.`);
  }

  const ok = divergenceCount === 0 || warnOnly;
  return {
    ok,
    reportText: lines.join("\n"),
    divergenceCount,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const warnOnly = process.argv.includes("--warn");
  const docArgIndex = process.argv.indexOf("--doc");
  const explicitDocPathFromFlag = docArgIndex >= 0 ? process.argv[docArgIndex + 1] : undefined;
  const positionalArg = process.argv.slice(2).find((arg) => !arg.startsWith("--"));
  const explicitDocPath = explicitDocPathFromFlag ?? positionalArg;
  const result = verifyApi({
    warnOnly,
    explicitDocPath,
  });

  if (result.ok) {
    if (result.divergenceCount > 0) {
      console.warn(result.reportText);
    } else {
      console.log(result.reportText);
    }
    process.exit(0);
  }

  console.error(result.reportText);
  process.exit(1);
}
