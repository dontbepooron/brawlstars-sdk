import type { EndpointName, HttpMethod } from "../types/client.js";

/**
 * Structured metadata attached to all API errors.
 */
export interface ApiErrorMetadata {
  endpoint: EndpointName;
  method: HttpMethod;
  statusCode?: number | undefined;
  body?: unknown;
  responseBody?: unknown;
  received?: unknown;
  retryAfterMs?: number | undefined;
  requestId?: string | undefined;
  cause?: unknown;
}

/**
 * Base error for all request failures.
 */
export class ApiError extends Error {
  public readonly endpoint: EndpointName;
  public readonly method: HttpMethod;
  public readonly statusCode?: number | undefined;
  public readonly body?: unknown;
  public readonly responseBody?: unknown;
  public readonly retryAfterMs?: number | undefined;
  public readonly requestId?: string | undefined;

  public constructor(message: string, metadata: ApiErrorMetadata) {
    super(message, metadata.cause ? { cause: metadata.cause } : undefined);

    this.name = "ApiError";
    this.endpoint = metadata.endpoint;
    this.method = metadata.method;
    this.statusCode = metadata.statusCode;
    this.body = metadata.body ?? metadata.responseBody ?? metadata.received;
    this.responseBody = this.body;
    this.retryAfterMs = metadata.retryAfterMs;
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
 * Backward-compatible alias for validation failures.
 */
export class ResponseValidationError extends ValidationError {
  public constructor(message: string, metadata: ApiErrorMetadata) {
    super(message, metadata);
    this.name = "ResponseValidationError";
  }
}
