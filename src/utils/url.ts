/**
 * Build request URL using base URL, path and optional query params.
 */
export function buildUrl(
  baseUrl: string,
  apiPath: string,
  query?: Readonly<Record<string, string | number | boolean | undefined>>,
): string {
  const base = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
  const path = apiPath.startsWith("/") ? apiPath : `/${apiPath}`;
  const url = new URL(`${base}${path}`);

  if (!query) {
    return url.toString();
  }

  const queryEntries = Object.entries(query)
    .filter((entry): entry is [string, string | number | boolean] => entry[1] !== undefined)
    .sort(([left], [right]) => left.localeCompare(right));

  for (const [key, value] of queryEntries) {
    if (value === undefined) {
      continue;
    }

    url.searchParams.set(key, String(value));
  }

  return url.toString();
}
