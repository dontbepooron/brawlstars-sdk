import type { ApiError } from "../errors/api-errors.js";
import type { ObservabilityOptions } from "./observability.js";

/**
 * HTTP method supported by the Brawl Stars API wrapper.
 */
export type HttpMethod = "GET";

/**
 * Endpoint identifiers used internally and in hook contexts.
 */
export type EndpointName =
  | "players.get"
  | "players.getBattleLog"
  | "clubs.get"
  | "clubs.getMembers"
  | "rankings.getClubs"
  | "rankings.getPlayers"
  | "rankings.getBrawlers"
  | "brawlers.list"
  | "brawlers.get"
  | "gamemodes.list"
  | "events.getRotation";

/**
 * Strategy used for retry jitter.
 */
export type RetryJitter = "full" | "none";

/**
 * Runtime response validation mode.
 */
export type ValidationMode = "off" | "warn" | "strict";

/**
 * Logger used by the SDK for runtime warnings and diagnostics.
 */
export interface ClientLogger {
  warn: (...messages: ReadonlyArray<unknown>) => void;
  error?: (...messages: ReadonlyArray<unknown>) => void;
  info?: (...messages: ReadonlyArray<unknown>) => void;
}

/**
 * Retry strategy options.
 */
export interface RetryOptions {
  maxAttempts: number;
  baseDelayMs: number;
  maxDelayMs: number;
  backoffFactor: number;
  jitter: RetryJitter;
  retryableStatusCodes: ReadonlyArray<number>;
}

/**
 * Per-endpoint cache policy overrides.
 */
export type EndpointCachePolicy = Partial<Record<EndpointName, number>>;

/**
 * In-memory cache options.
 */
export interface CacheOptions {
  maxSize?: number | undefined;
  ttlMs?: number | undefined;
  endpointTtlMs?: EndpointCachePolicy | undefined;
}

/**
 * Request-level cache override.
 */
export interface RequestCacheOptions {
  enabled?: boolean | undefined;
  ttlMs?: number | undefined;
}

/**
 * Context passed to `beforeRequest` hooks.
 */
export interface BeforeRequestContext {
  endpoint: EndpointName;
  method: HttpMethod;
  url: string;
  attempt: number;
  requestId: string;
  headers: Readonly<Record<string, string>>;
}

/**
 * Context passed to `afterResponse` hooks.
 */
export interface AfterResponseContext {
  endpoint: EndpointName;
  method: HttpMethod;
  url: string;
  attempt: number;
  requestId: string;
  durationMs: number;
  statusCode: number;
  headers: Readonly<Record<string, string>>;
}

/**
 * Context passed to `onError` hooks.
 */
export interface ErrorContext {
  endpoint: EndpointName;
  method: HttpMethod;
  url: string;
  attempt: number;
  requestId: string;
  durationMs: number;
  willRetry: boolean;
  error: ApiError;
}

/**
 * Context passed to `onRateLimit` hooks.
 */
export interface RateLimitContext {
  endpoint: EndpointName;
  method: HttpMethod;
  url: string;
  attempt: number;
  requestId: string;
  statusCode: number;
  retryAfter: number | null;
  headers: Readonly<Record<string, string>>;
}

/**
 * Async hook function.
 */
export type HookFn<TContext> = (context: TContext) => void | Promise<void>;

/**
 * Hook definitions for request lifecycle events.
 */
export interface ClientHooks {
  beforeRequest?: HookFn<BeforeRequestContext> | ReadonlyArray<HookFn<BeforeRequestContext>> | undefined;
  afterResponse?: HookFn<AfterResponseContext> | ReadonlyArray<HookFn<AfterResponseContext>> | undefined;
  onError?: HookFn<ErrorContext> | ReadonlyArray<HookFn<ErrorContext>> | undefined;
  onRateLimit?: HookFn<RateLimitContext> | ReadonlyArray<HookFn<RateLimitContext>> | undefined;
}

/**
 * Main client constructor options.
 */
export interface BrawlStarsClientOptions {
  token: string;
  baseUrl?: string | undefined;
  timeoutMs?: number | undefined;
  retries?: number | Partial<RetryOptions> | undefined;
  concurrencyLimit?: number | undefined;
  cache?: boolean | CacheOptions | undefined;
  validation?: ValidationMode | undefined;
  /**
   * @deprecated Use `validation` instead.
   */
  validateResponses?: boolean | undefined;
  hooks?: ClientHooks | undefined;
  observability?: ObservabilityOptions | undefined;
  fetch?: typeof fetch | undefined;
  logger?: ClientLogger | undefined;
  cacheKeyHeaders?: ReadonlyArray<string> | undefined;
}

/**
 * Per-request override options.
 */
export interface RequestOptions {
  timeoutMs?: number | undefined;
  retries?: number | Partial<RetryOptions> | undefined;
  signal?: AbortSignal | undefined;
  headers?: HeadersInit | undefined;
  cache?: boolean | RequestCacheOptions | undefined;
  validation?: ValidationMode | undefined;
  /**
   * @deprecated Use `validation` instead.
   */
  validateResponse?: boolean | undefined;
  hooks?: ClientHooks | undefined;
}
