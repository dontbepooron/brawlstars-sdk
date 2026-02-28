import type {
  EndpointName,
  HttpMethod,
  RequestCacheOptions,
  RetryOptions,
  ValidationMode,
} from "../types/client.js";

/**
 * Request metadata attached to errors.
 */
export interface ApiErrorRequest {
  method: HttpMethod;
  url: string;
  options?: {
    timeoutMs?: number | undefined;
    retries?: number | Partial<RetryOptions> | undefined;
    cache?: boolean | RequestCacheOptions | undefined;
    validation?: ValidationMode | undefined;
    headers?: Readonly<Record<string, string>> | undefined;
  } | undefined;
}

/**
 * Structured metadata attached to all API errors.
 */
export interface ApiErrorMetadata {
  endpoint: EndpointName;
  method: HttpMethod;
  request?: ApiErrorRequest | undefined;
  statusCode?: number | undefined;
  headers?: Readonly<Record<string, string>> | undefined;
  body?: unknown;
  responseBody?: unknown;
  received?: unknown;
  retryAfter?: number | null | undefined;
  retryAfterMs?: number | undefined;
  requestId?: string | undefined;
  cause?: unknown;
}

/**
 * Metadata for strict response validation failures.
 */
export interface ResponseValidationMetadata extends ApiErrorMetadata {
  expectedSchema: string;
  actualPayload: unknown;
}

/**
 * Base error for all request failures.
 */
export class ApiError extends Error {
  public readonly endpoint: EndpointName;
  public readonly method: HttpMethod;
  public readonly request?: ApiErrorRequest | undefined;
  public readonly statusCode?: number | undefined;
  public readonly headers: Readonly<Record<string, string>>;
  public readonly body?: unknown;
  public readonly responseBody?: unknown;
  public readonly retryAfter: number | null;
  public readonly retryAfterMs?: number | undefined;
  public readonly requestId?: string | undefined;

  public constructor(message: string, metadata: ApiErrorMetadata) {
    super(message, metadata.cause ? { cause: metadata.cause } : undefined);

    this.name = "ApiError";
    this.endpoint = metadata.endpoint;
    this.method = metadata.method;
    this.request = metadata.request;
    this.statusCode = metadata.statusCode;
    this.headers = metadata.headers ?? {};
    this.body = metadata.body ?? metadata.responseBody ?? metadata.received;
    this.responseBody = this.body;
    this.retryAfter =
      metadata.retryAfter
      ?? (metadata.retryAfterMs !== undefined ? Math.max(0, Math.ceil(metadata.retryAfterMs / 1000)) : null);
    this.retryAfterMs =
      metadata.retryAfterMs
      ?? (this.retryAfter !== null ? this.retryAfter * 1000 : undefined);
    this.requestId = metadata.requestId;
  }
}

/**
 * Error raised for 4xx responses produced by the API.
 */
export class ClientError extends ApiError {
  public constructor(message: string, metadata: ApiErrorMetadata) {
    super(message, metadata);
    this.name = "ClientError";
  }
}

/**
 * Error raised when the API returns a throttling response.
 */
export class RateLimitError extends ApiError {
  public constructor(message: string, metadata: ApiErrorMetadata) {
    super(message, metadata);
    this.name = "RateLimitError";
  }
}

/**
 * Error raised when a request exceeds the configured timeout.
 */
export class TimeoutError extends ApiError {
  public constructor(message: string, metadata: ApiErrorMetadata) {
    super(message, metadata);
    this.name = "TimeoutError";
  }
}

/**
 * Error raised when network transport fails.
 */
export class NetworkError extends ApiError {
  public constructor(message: string, metadata: ApiErrorMetadata) {
    super(message, metadata);
    this.name = "NetworkError";
  }
}

/**
 * Error raised when runtime response validation fails.
 */
export class ValidationError extends ApiError {
  public constructor(message: string, metadata: ApiErrorMetadata) {
    super(message, metadata);
    this.name = "ValidationError";
  }
}

/**
 * Error raised when strict response schema validation fails.
 */
export class ResponseValidationError extends ValidationError {
  public readonly expectedSchema: string;
  public readonly actualPayload: unknown;

  public constructor(message: string, metadata: ResponseValidationMetadata) {
    super(message, metadata);
    this.name = "ResponseValidationError";
    this.expectedSchema = metadata.expectedSchema;
    this.actualPayload = metadata.actualPayload;
  }
}
