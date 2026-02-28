import type { EntityTag } from "../types/api.js";

/**
 * Normalize a player/club tag and encode it for use inside API paths.
 */
export function encodeTag(tag: EntityTag): string {
  const normalized = String(tag).trim().toUpperCase();
  return encodeURIComponent(normalized.startsWith("#") ? normalized : `#${normalized}`);
}
