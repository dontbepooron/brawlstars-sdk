import type { CursorPaginationQuery } from "../types/api.js";

/**
 * Validate cursor pagination parameters and normalize query payload.
 */
export function normalizeCursorPaginationQuery(
  query: CursorPaginationQuery | undefined,
): Readonly<Record<string, string | number | boolean | undefined>> | undefined {
  if (!query) {
    return undefined;
  }

  const hasBefore = typeof query.before === "string" && query.before.length > 0;
  const hasAfter = typeof query.after === "string" && query.after.length > 0;

  if (hasBefore && hasAfter) {
    throw new Error("Only one of `before` or `after` can be provided.");
  }

  if (query.limit !== undefined) {
    if (!Number.isInteger(query.limit) || query.limit <= 0) {
      throw new Error("`limit` must be a positive integer when provided.");
    }
  }

  return {
    before: hasBefore ? query.before : undefined,
    after: hasAfter ? query.after : undefined,
    limit: query.limit,
  };
}
