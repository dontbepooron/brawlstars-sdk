#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE"]);
const DEFAULT_SPEC_PATH = path.resolve(process.cwd(), "../Brawl Stars API.txt");
const DEFAULT_OUTPUT_PATH = path.resolve(process.cwd(), "docs/API_DISCOVERY.md");

/**
 * Parse endpoint parameter declarations from a Swagger UI text export block.
 * @param {string[]} block
 * @returns {Array<{name: string; required: boolean; type: string; in: string; description: string}>}
 */
function parseParameters(block) {
  const params = [];
  const parametersIndex = block.findIndex((line) => line.trim() === "Parameters");

  if (parametersIndex === -1) {
    return params;
  }

  if (block[parametersIndex + 1]?.trim() === "No parameters") {
    return params;
  }

  for (let i = parametersIndex + 2; i < block.length; i += 1) {
    const nameMatch = block[i].trim().match(/^([A-Za-z0-9_]+)(\s*\*)?$/);

    if (!nameMatch) {
      continue;
    }

    const type = block[i + 1]?.trim();
    const location = block[i + 2]?.trim();

    if (!type || !location || !/^\((path|query|header|body)\)$/.test(location)) {
      continue;
    }

    const name = nameMatch[1];
    const normalizedLocation = location.slice(1, -1);

    if (params.some((param) => param.name === name && param.in === normalizedLocation)) {
      continue;
    }

    params.push({
      name,
      required: Boolean(nameMatch[2]),
      type,
      in: normalizedLocation,
      description: block[i + 3]?.trim() ?? "",
    });
  }

  return params;
}

/**
 * Parse all response status codes and best-effort schema names from an endpoint block.
 * @param {string[]} block
 * @returns {Array<{statusCode: number; description: string; schema: string | null}>}
 */
function parseResponses(block) {
  const responses = [];

  for (let i = 0; i < block.length; i += 1) {
    const codeMatch = block[i].trim().match(/^([1-5]\d\d)$/);

    if (!codeMatch) {
      continue;
    }

    const statusCode = Number(codeMatch[1]);
    const description = block[i + 1]?.trim() ?? "";

    let schema = null;
    for (let j = i; j < Math.min(i + 40, block.length - 1); j += 1) {
      if (block[j].trim() === "Model") {
        schema = block[j + 1]?.trim() ?? null;
        break;
      }
    }

    responses.push({ statusCode, description, schema });
  }

  return responses;
}

/**
 * Parse endpoint blocks from the full spec text.
 * @param {string[]} lines
 * @returns {Array<{method: string; path: string; summary: string; description: string; parameters: ReturnType<typeof parseParameters>; responses: ReturnType<typeof parseResponses>}>}
 */
function parseEndpoints(lines) {
  const starts = [];

  for (let i = 0; i < lines.length - 1; i += 1) {
    const method = lines[i].trim();
    const apiPath = lines[i + 1].trim();

    if (METHODS.has(method) && apiPath.startsWith("/")) {
      starts.push({ method, apiPath, start: i + 1 });
    }
  }

  const endpoints = [];

  for (let index = 0; index < starts.length; index += 1) {
    const current = starts[index];
    const end = index + 1 < starts.length ? starts[index + 1].start - 2 : lines.length - 1;
    const block = lines.slice(current.start, end + 1);

    endpoints.push({
      method: current.method,
      path: current.apiPath,
      summary: block[1]?.trim() ?? "",
      description: block[2]?.trim() ?? "",
      parameters: parseParameters(block),
      responses: parseResponses(block),
    });
  }

  return endpoints;
}

/**
 * Parse model declarations from the `Models` section.
 * @param {string[]} lines
 * @returns {Array<{name: string; properties: Array<{name: string; type: string}>}>}
 */
function parseModels(lines) {
  const modelsStart = lines.findIndex((line) => line.trim() === "Models");

  if (modelsStart === -1) {
    return [];
  }

  const modelStartRegex = /^([A-Za-z][A-Za-z0-9]*)\[[^\n{]*\{|^([A-Za-z][A-Za-z0-9]*)\{$/;
  const models = [];
  const names = new Set();

  let current = null;
  let depth = 0;

  for (let i = modelsStart + 1; i < lines.length; i += 1) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (!current) {
      const startMatch = line.match(modelStartRegex);
      if (!startMatch) {
        continue;
      }

      const modelName = (startMatch[1] ?? startMatch[2]);
      if (names.has(modelName)) {
        current = null;
        depth = (line.match(/\{/g) ?? []).length - (line.match(/\}/g) ?? []).length;
        while (depth > 0 && i + 1 < lines.length) {
          i += 1;
          const skipLine = lines[i].trim();
          depth += (skipLine.match(/\{/g) ?? []).length;
          depth -= (skipLine.match(/\}/g) ?? []).length;
        }
        depth = 0;
        continue;
      }

      current = { name: modelName, properties: [] };
      depth = (line.match(/\{/g) ?? []).length - (line.match(/\}/g) ?? []).length;

      if (depth <= 0) {
        models.push(current);
        names.add(modelName);
        current = null;
        depth = 0;
      }

      continue;
    }

    if (depth === 1) {
      const propertyMatch = rawLine.match(/^([A-Za-z0-9_]+)\t(.+)$/);
      if (propertyMatch) {
        current.properties.push({
          name: propertyMatch[1],
          type: propertyMatch[2].trim(),
        });
      }
    }

    depth += (line.match(/\{/g) ?? []).length;
    depth -= (line.match(/\}/g) ?? []).length;

    if (depth <= 0) {
      models.push(current);
      names.add(current.name);
      current = null;
      depth = 0;
    }
  }

  return models;
}

/**
 * @param {string} schema
 * @returns {string}
 */
function simplifySchemaName(schema) {
  return schema
    .replace(/\{.*/u, "")
    .replace(/\[.*/u, "")
    .trim();
}

/**
 * Render discovery markdown.
 * @param {string} sourcePath
 * @param {ReturnType<typeof parseEndpoints>} endpoints
 * @param {ReturnType<typeof parseModels>} models
 * @returns {string}
 */
function renderMarkdown(sourcePath, endpoints, models) {
  const discoveredAt = new Date().toISOString();
  const lines = [];

  lines.push("# Brawl Stars API Discovery");
  lines.push("");
  lines.push(`- Source file: \`${sourcePath}\``);
  lines.push(`- Parsed at (UTC): \`${discoveredAt}\``);
  lines.push(`- Endpoints detected: **${endpoints.length}**`);
  lines.push(`- Models detected: **${models.length}**`);
  lines.push("");
  lines.push("## Endpoint Inventory");
  lines.push("");
  lines.push("| Method | Path | Summary | 200 Schema | Parameters |");
  lines.push("| --- | --- | --- | --- | --- |");

  for (const endpoint of endpoints) {
    const success = endpoint.responses.find((response) => response.statusCode === 200);
    const schema = success?.schema ? simplifySchemaName(success.schema) : "-";
    const params = endpoint.parameters.length === 0
      ? "None"
      : endpoint.parameters
        .map((param) => `${param.name}${param.required ? "*" : ""} (${param.in}:${param.type})`)
        .join(", ");

    lines.push(`| ${endpoint.method} | \`${endpoint.path}\` | ${endpoint.summary || "-"} | \`${schema}\` | ${params} |`);
  }

  lines.push("");
  lines.push("## Endpoint Details");
  lines.push("");

  for (const endpoint of endpoints) {
    lines.push(`### ${endpoint.method} ${endpoint.path}`);
    lines.push("");
    lines.push(`- Summary: ${endpoint.summary || "-"}`);
    lines.push(`- Description: ${endpoint.description || "-"}`);

    if (endpoint.parameters.length === 0) {
      lines.push("- Parameters: None");
    } else {
      lines.push("- Parameters:");
      for (const parameter of endpoint.parameters) {
        const requirement = parameter.required ? "required" : "optional";
        lines.push(`  - \`${parameter.name}\` (${parameter.in}, ${parameter.type}, ${requirement}) - ${parameter.description || "No description"}`);
      }
    }

    lines.push("- Responses:");
    for (const response of endpoint.responses) {
      const schema = response.schema ? simplifySchemaName(response.schema) : "Unknown";
      lines.push(`  - \`${response.statusCode}\`: ${response.description || "-"} (schema: \`${schema}\`)`);
    }

    lines.push("");
  }

  lines.push("## Schema Inventory");
  lines.push("");
  lines.push("Top-level model declarations parsed from the `Models` section.");
  lines.push("");

  for (const model of models) {
    if (model.properties.length === 0) {
      lines.push(`- \`${model.name}\`: no top-level properties detected in the text export.`);
      continue;
    }

    const propertyList = model.properties
      .map((property) => `\`${property.name}: ${property.type}\``)
      .join(", ");

    lines.push(`- \`${model.name}\`: ${propertyList}`);
  }

  lines.push("");
  lines.push("## Observed Contract Notes");
  lines.push("");
  lines.push("- All discovered operations are read-only (`GET`).");
  lines.push("- `400`, `403`, `404`, `429`, `500`, and `503` share `ClientError` response shape.");
  lines.push("- Several list responses expose `before` / `after` cursor parameters, implying cursor pagination semantics.");
  lines.push("- Enum labels are present but enum values are not listed in this text export (`Array [N]` placeholders). Types should remain conservative (`string`) unless values are sourced elsewhere.");

  return `${lines.join("\n")}\n`;
}

function main() {
  const sourcePath = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_SPEC_PATH;
  const outputPath = process.argv[3] ? path.resolve(process.argv[3]) : DEFAULT_OUTPUT_PATH;

  const fileContent = fs.readFileSync(sourcePath, "utf8");
  const lines = fileContent.split(/\r?\n/);

  const endpoints = parseEndpoints(lines);
  const models = parseModels(lines);
  const markdown = renderMarkdown(sourcePath, endpoints, models);

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, markdown, "utf8");
}

main();
