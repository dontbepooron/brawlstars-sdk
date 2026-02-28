import type { ApiListResponse, Paging } from "../types/api.js";
import { isArrayOf, isRecord, isString } from "./guards.js";

function isPaging(value: unknown): value is Paging {
  if (!isRecord(value)) {
    return false;
  }

  if (value.cursors === undefined) {
    return true;
  }

  if (!isRecord(value.cursors)) {
    return false;
  }

  const before = value.cursors.before;
  const after = value.cursors.after;

  return (before === undefined || isString(before)) && (after === undefined || isString(after));
}

/**
 * Normalize list payloads to `{ items, paging }`.
 */
export function normalizeListResponse<TItem>(
  payload: unknown,
  itemGuard: (value: unknown) => value is TItem,
): ApiListResponse<TItem> {
  if (isArrayOf(payload, itemGuard)) {
    return { items: payload };
  }

  if (!isRecord(payload)) {
    throw new Error("Expected list response object or array.");
  }

  const items = payload.items;
  if (!isArrayOf(items, itemGuard)) {
    throw new Error("Expected `items` array in list response.");
  }

  const paging = payload.paging;
  if (paging !== undefined && !isPaging(paging)) {
    throw new Error("Invalid `paging` object in list response.");
  }

  return {
    items,
    paging,
  };
}
