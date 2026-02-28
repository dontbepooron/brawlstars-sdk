export { BrawlStarsClient } from "./client/brawl-stars-client.js";
export { createBrawlStarsClient } from "./client/create-client.js";

export {
  ApiError,
  ClientError,
  ValidationError,
  NetworkError,
  RateLimitError,
  ResponseValidationError,
  TimeoutError,
} from "./errors/api-errors.js";

export type {
  ApiErrorMetadata,
  ApiErrorRequest,
  ResponseValidationMetadata,
} from "./errors/api-errors.js";

export { createPromClientAdapter } from "./observability/prom-client-adapter.js";
export { encodeTag } from "./utils/tag.js";
export type { EncodeTagOptions } from "./utils/tag.js";

export type * from "./types/index.js";
