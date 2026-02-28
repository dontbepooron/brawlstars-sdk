import type { CursorPaginationQuery } from "../types/api.js";
import type { RequestOptions, ValidationMode } from "../types/client.js";

interface PaginatedResolution {
  query: CursorPaginationQuery | undefined;
  requestOptions: RequestOptions | undefined;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isValidationMode(value: unknown): value is ValidationMode {
  return value === "off" || value === "warn" || value === "strict";
}

/**
 * Resolve modern and legacy arguments for paginated endpoint methods.
 */
export function resolvePaginatedArgs(
  first:
    | (RequestOptions & CursorPaginationQuery)
    | CursorPaginationQuery
    | undefined,
  second?: RequestOptions,
): PaginatedResolution {
  if (second !== undefined) {
    return {
      query: first as CursorPaginationQuery | undefined,
      requestOptions: second,
    };
  }

  if (!first) {
    return {
      query: undefined,
      requestOptions: undefined,
    };
  }

  if (!isObject(first)) {
    return {
      query: undefined,
      requestOptions: undefined,
    };
  }

  const query: CursorPaginationQuery = {
    before: typeof first.before === "string" ? first.before : undefined,
    after: typeof first.after === "string" ? first.after : undefined,
    limit: typeof first.limit === "number" ? first.limit : undefined,
  };

  const requestOptions: RequestOptions = {
    timeoutMs: typeof first.timeoutMs === "number" ? first.timeoutMs : undefined,
    retries:
      typeof first.retries === "number" || isObject(first.retries)
        ? first.retries
        : undefined,
    signal: first.signal instanceof AbortSignal ? first.signal : undefined,
    headers: first.headers as HeadersInit | undefined,
    cache:
      typeof first.cache === "boolean" || isObject(first.cache)
        ? first.cache
        : undefined,
    validation: isValidationMode(first.validation) ? first.validation : undefined,
    validateResponse:
      typeof first.validateResponse === "boolean" ? first.validateResponse : undefined,
    hooks: isObject(first.hooks) ? (first.hooks as RequestOptions["hooks"]) : undefined,
  };

  const hasQuery =
    query.before !== undefined
    || query.after !== undefined
    || query.limit !== undefined;

  const hasRequestOptions =
    requestOptions.timeoutMs !== undefined
    || requestOptions.retries !== undefined
    || requestOptions.signal !== undefined
    || requestOptions.headers !== undefined
    || requestOptions.cache !== undefined
    || requestOptions.validation !== undefined
    || requestOptions.validateResponse !== undefined
    || requestOptions.hooks !== undefined;

  return {
    query: hasQuery ? query : undefined,
    requestOptions: hasRequestOptions ? requestOptions : undefined,
  };
}
