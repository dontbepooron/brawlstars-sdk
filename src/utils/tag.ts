import type { EntityTag } from "../types/api.js";

/**
 * Options for tag encoding.
 */
export interface EncodeTagOptions {
  uppercase?: boolean | undefined;
}

/**
 * Normalize a player/club tag and encode it for use inside API paths.
 */
export function encodeTag(tag: EntityTag, options?: EncodeTagOptions): string {
  const uppercase = options?.uppercase ?? true;
  const compactTag = String(tag).replace(/\s+/gu, "");
  const normalizedTag = uppercase ? compactTag.toUpperCase() : compactTag;
  const prefixedTag = normalizedTag.startsWith("#") ? normalizedTag : `#${normalizedTag}`;

  return encodeURIComponent(prefixedTag);
}
