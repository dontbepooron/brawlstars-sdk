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

export type { ApiErrorMetadata } from "./errors/api-errors.js";

export { createPromClientAdapter } from "./observability/prom-client-adapter.js";

export type * from "./types/index.js";
