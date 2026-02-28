import {
  ApiError,
  ClientError,
  NetworkError,
  RateLimitError,
  TimeoutError,
  ValidationError,
} from "../errors/api-errors.js";
import { ObservabilityDispatcher } from "../observability/dispatcher.js";
import type { EndpointParser } from "./response-parsers.js";
import type {
  BrawlStarsClientOptions,
  CacheOptions,
  EndpointName,
  HttpMethod,
  RequestCacheOptions,
  RequestOptions,
  RetryOptions,
} from "../types/client.js";
import { createRequestSignal } from "../utils/abort.js";
import { mergeHeaders, toSafeHeaderObject } from "../utils/headers.js";
import { mergeHooks, normalizeHooks, type NormalizedHooks } from "../utils/hooks.js";
import { LruTtlCache } from "../utils/lru-cache.js";
import {
  isRateLimitExhausted,
  parseRateLimitDelayMs,
  parseRateLimitScope,
  parseRetryAfterMs,
} from "../utils/rate-limit.js";
import { computeRetryDelayMs, isRetryableStatus, resolveRetryOptions } from "../utils/retry.js";
import { Semaphore } from "../utils/semaphore.js";
import { sleep } from "../utils/sleep.js";
import { buildUrl } from "../utils/url.js";

interface ResolvedCacheSettings {
  enabled: boolean;
  maxSize: number;
  ttlMs: number;
  endpointTtlMs: Partial<Record<EndpointName, number>>;
}

interface InternalRequestConfig<TResponse> {
  endpoint: EndpointName;
  method: HttpMethod;
  path: string;
  query?: Readonly<Record<string, string | number | boolean | undefined>> | undefined;
  options?: RequestOptions | undefined;
  parser: EndpointParser<TResponse>;
}

interface ResolvedCachePolicy {
  enabled: boolean;
  ttlMs: number;
}

const DEFAULT_TIMEOUT_MS = 12_000;
const DEFAULT_CONCURRENCY_LIMIT = 8;

/**
 * Internal HTTP layer used by all endpoint resources.
 */
export class HttpClient {
  private readonly fetchFn: typeof fetch;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly retryOptions: RetryOptions;
  private readonly validateResponses: boolean;
  private readonly defaultHeaders: Headers;
  private readonly hooks: NormalizedHooks;
  private readonly observability: ObservabilityDispatcher;
  private readonly cacheSettings: ResolvedCacheSettings;
  private readonly cache: LruTtlCache<string, unknown> | null;
  private readonly semaphore: Semaphore;

  private globalRateLimitUntilMs = 0;
  private readonly routeRateLimitUntilMs = new Map<string, number>();
  private readonly endpointCacheIndex = new Map<EndpointName, Set<string>>();
  private requestCounter = 0;

  public constructor(options: BrawlStarsClientOptions) {
    const token = options.token.trim();
    if (!token) {
      throw new Error("BrawlStarsClient requires a non-empty token.");
    }

    this.fetchFn = options.fetch ?? globalThis.fetch;
    if (!this.fetchFn) {
      throw new Error("No fetch implementation available. Provide options.fetch.");
    }

    this.baseUrl = (options.baseUrl ?? "https://api.brawlstars.com/v1").replace(/\/+$/u, "");
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.retryOptions = resolveRetryOptions(options.retries);
    this.validateResponses = options.validateResponses ?? true;
    this.defaultHeaders = new Headers({
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    });
    this.hooks = normalizeHooks(options.hooks);
    this.observability = new ObservabilityDispatcher(
      options.observability?.listeners,
      options.observability?.metrics,
    );

    this.cacheSettings = this.resolveCacheSettings(options.cache);
    this.cache = this.cacheSettings.enabled
      ? new LruTtlCache<string, unknown>(this.cacheSettings.maxSize)
      : null;

    const concurrency = options.concurrencyLimit ?? DEFAULT_CONCURRENCY_LIMIT;
    this.semaphore = new Semaphore(concurrency);
  }

  /**
   * Execute a typed request against the API.
   */
  public async request<TResponse>(config: InternalRequestConfig<TResponse>): Promise<TResponse> {
    return this.executeRequest(config);
  }

  /**
   * Clear all in-memory cached responses.
   */
  public clearCache(): void {
    this.cache?.clear();
    this.endpointCacheIndex.clear();
  }

  /**
   * Invalidate cached responses for a given endpoint, or all endpoints when omitted.
   */
  public invalidateCache(endpoint?: EndpointName): number {
    if (!this.cache) {
      return 0;
    }

    if (!endpoint) {
      const sizeBefore = this.cache.size();
      this.cache.clear();
      this.endpointCacheIndex.clear();
      return sizeBefore;
    }

    const keys = this.endpointCacheIndex.get(endpoint);
    if (!keys) {
      return 0;
    }

    let removed = 0;
    for (const key of keys) {
      if (this.cache.delete(key)) {
        removed += 1;
      }
    }
    this.endpointCacheIndex.delete(endpoint);
    return removed;
  }

  private async executeRequest<TResponse>(
    config: InternalRequestConfig<TResponse>,
  ): Promise<TResponse> {
    const retryOptions = resolveRetryOptions(config.options?.retries ?? this.retryOptions);
    const timeoutMs = config.options?.timeoutMs ?? this.timeoutMs;
    const validateResponses = config.options?.validateResponse ?? this.validateResponses;
    const hooks = mergeHooks(this.hooks, config.options?.hooks);

    const url = buildUrl(this.baseUrl, config.path, config.query);
    const headers = mergeHeaders(this.defaultHeaders, config.options?.headers);
    const safeRequestHeaders = toSafeHeaderObject(headers);

    const requestId = this.createRequestId();
    const routeKey = config.endpoint;
    const cachePolicy = this.resolveCachePolicy(config.endpoint, config.options?.cache);
    const cacheKey = this.createCacheKey(config.method, url, headers);
    const canUseCache = cachePolicy.enabled && this.cache && this.isCacheableMethod(config.method);

    if (canUseCache) {
      const cached = this.cache.get(cacheKey);
      if (cached !== undefined) {
        return cached as TResponse;
      }
    }

    for (let attempt = 1; attempt <= retryOptions.maxAttempts; attempt += 1) {
      await this.waitForRateLimitWindow(routeKey);
      const release = await this.semaphore.acquire();

      const startedAt = Date.now();
      const { signal, cleanup, timedOut } = createRequestSignal(timeoutMs, config.options?.signal);
      let emittedAttemptError = false;

      try {
        await this.observability.emitRequestStart({
          requestId,
          endpoint: config.endpoint,
          method: config.method,
          url,
          attempt,
        });

        for (const hook of hooks.beforeRequest) {
          await hook({
            endpoint: config.endpoint,
            method: config.method,
            url,
            attempt,
            requestId,
            headers: safeRequestHeaders,
          });
        }

        const response = await this.fetchFn(url, {
          method: config.method,
          headers,
          signal,
        });

        const durationMs = Date.now() - startedAt;
        const safeResponseHeaders = toSafeHeaderObject(response.headers);

        await this.observability.emitRequestEnd({
          requestId,
          endpoint: config.endpoint,
          method: config.method,
          url,
          attempt,
          statusCode: response.status,
          durationMs,
        });

        for (const hook of hooks.afterResponse) {
          await hook({
            endpoint: config.endpoint,
            method: config.method,
            url,
            attempt,
            requestId,
            durationMs,
            statusCode: response.status,
            headers: safeResponseHeaders,
          });
        }

        this.updateRateLimitState(response.headers, response.status, routeKey);

        if (response.ok) {
          const payload = await this.parseResponseBody(response);

          let parsed: TResponse;
          try {
            parsed = config.parser(payload, validateResponses);
          } catch (error) {
            throw new ValidationError("Response schema validation failed.", {
              endpoint: config.endpoint,
              method: config.method,
              statusCode: response.status,
              received: payload,
              requestId,
              cause: error,
            });
          }

          if (canUseCache) {
            this.cache.set(cacheKey, parsed, cachePolicy.ttlMs);
            this.trackEndpointCacheKey(config.endpoint, cacheKey);
          }

          cleanup();
          return parsed;
        }

        const errorBody = await this.parseResponseBody(response);
        const retryAfterMs = parseRetryAfterMs(response.headers.get("retry-after"));
        const requestHeaderId = response.headers.get("x-request-id") ?? undefined;
        const canRetry =
          attempt < retryOptions.maxAttempts && isRetryableStatus(response.status, retryOptions);

        const error = this.createApiError(
          config.endpoint,
          config.method,
          response.status,
          errorBody,
          retryAfterMs,
          requestHeaderId,
        );

        await this.emitError(hooks, {
          endpoint: config.endpoint,
          method: config.method,
          url,
          attempt,
          requestId,
          durationMs,
          willRetry: canRetry,
          error,
        });
        emittedAttemptError = true;

        cleanup();

        if (!canRetry) {
          throw error;
        }

        const rateLimitDelayMs = parseRateLimitDelayMs(response.headers);
        const retryDelayMs = computeRetryDelayMs(
          attempt,
          retryOptions,
          Math.random(),
          rateLimitDelayMs,
        );

        if (retryDelayMs > 0) {
          await sleep(retryDelayMs);
        }

        continue;
      } catch (error) {
        cleanup();

        if (error instanceof ApiError) {
          if (!emittedAttemptError) {
            await this.emitError(hooks, {
              endpoint: config.endpoint,
              method: config.method,
              url,
              attempt,
              requestId,
              durationMs: Date.now() - startedAt,
              willRetry: false,
              error,
            });
          }

          throw error;
        }

        const durationMs = Date.now() - startedAt;
        const wasExternallyAborted = Boolean(config.options?.signal?.aborted) && !timedOut();
        const canRetry = attempt < retryOptions.maxAttempts && !wasExternallyAborted;

        const networkError = timedOut()
          ? new TimeoutError("Request timed out.", {
              endpoint: config.endpoint,
              method: config.method,
              requestId,
              cause: error,
            })
          : new NetworkError(
            wasExternallyAborted ? "Request was aborted by caller." : "Network request failed.",
            {
              endpoint: config.endpoint,
              method: config.method,
              requestId,
              cause: error,
            },
          );

        await this.emitError(hooks, {
          endpoint: config.endpoint,
          method: config.method,
          url,
          attempt,
          requestId,
          durationMs,
          willRetry: canRetry,
          error: networkError,
        });

        if (!canRetry) {
          throw networkError;
        }

        const retryDelayMs = computeRetryDelayMs(attempt, retryOptions, Math.random());
        if (retryDelayMs > 0) {
          await sleep(retryDelayMs);
        }
      } finally {
        release();
      }
    }

    throw new ApiError("Request attempts exhausted.", {
      endpoint: config.endpoint,
      method: config.method,
      requestId,
    });
  }

  private createRequestId(): string {
    this.requestCounter += 1;
    return `${Date.now().toString(36)}-${this.requestCounter.toString(36)}`;
  }

  private createApiError(
    endpoint: EndpointName,
    method: HttpMethod,
    statusCode: number,
    body: unknown,
    retryAfterMs: number | undefined,
    requestId: string | undefined,
  ): ApiError {
    const metadata = {
      endpoint,
      method,
      statusCode,
      body,
      retryAfterMs,
      requestId,
    };

    if (statusCode === 429) {
      return new RateLimitError("Rate limit exceeded.", metadata);
    }

    if (statusCode >= 400 && statusCode < 500) {
      return new ClientError(`API request failed with status ${statusCode}.`, metadata);
    }

    return new ApiError(`API request failed with status ${statusCode}.`, metadata);
  }

  private async emitError(
    hooks: NormalizedHooks,
    context: {
      endpoint: EndpointName;
      method: HttpMethod;
      url: string;
      attempt: number;
      requestId: string;
      durationMs: number;
      willRetry: boolean;
      error: ApiError;
    },
  ): Promise<void> {
    await this.observability.emitRequestError({
      requestId: context.requestId,
      endpoint: context.endpoint,
      method: context.method,
      url: context.url,
      attempt: context.attempt,
      durationMs: context.durationMs,
      willRetry: context.willRetry,
      error: context.error,
    });

    for (const hook of hooks.onError) {
      await hook(context);
    }
  }

  private resolveCacheSettings(cache: boolean | CacheOptions | undefined): ResolvedCacheSettings {
    if (cache === false) {
      return {
        enabled: false,
        maxSize: 0,
        ttlMs: 0,
        endpointTtlMs: {},
      };
    }

    if (cache === true || cache === undefined) {
      return {
        enabled: cache === true,
        maxSize: 500,
        ttlMs: 30_000,
        endpointTtlMs: {},
      };
    }

    return {
      enabled: true,
      maxSize: cache.maxSize ?? 500,
      ttlMs: cache.ttlMs ?? 30_000,
      endpointTtlMs: cache.endpointTtlMs ?? {},
    };
  }

  private resolveCachePolicy(
    endpoint: EndpointName,
    requestCache: boolean | RequestCacheOptions | undefined,
  ): ResolvedCachePolicy {
    if (!this.cacheSettings.enabled || this.cache === null) {
      return { enabled: false, ttlMs: 0 };
    }

    if (requestCache === false) {
      return { enabled: false, ttlMs: 0 };
    }

    const endpointTtlMs = this.cacheSettings.endpointTtlMs[endpoint];
    const ttlMs =
      typeof requestCache === "object" && requestCache.ttlMs !== undefined
        ? requestCache.ttlMs
        : endpointTtlMs ?? this.cacheSettings.ttlMs;

    const enabled =
      requestCache === true
      || requestCache === undefined
      || (typeof requestCache === "object" && requestCache.enabled !== false);

    return {
      enabled,
      ttlMs,
    };
  }

  private isCacheableMethod(method: HttpMethod): boolean {
    return method === "GET";
  }

  private trackEndpointCacheKey(endpoint: EndpointName, cacheKey: string): void {
    const existing = this.endpointCacheIndex.get(endpoint);
    if (existing) {
      existing.add(cacheKey);
      return;
    }

    this.endpointCacheIndex.set(endpoint, new Set([cacheKey]));
  }

  private createCacheKey(method: HttpMethod, url: string, headers: Headers): string {
    const parsed = new URL(url);
    const sortedQuery = [...parsed.searchParams.entries()]
      .sort(([leftKey, leftValue], [rightKey, rightValue]) => {
        if (leftKey === rightKey) {
          return leftValue.localeCompare(rightValue);
        }

        return leftKey.localeCompare(rightKey);
      })
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
      .join("&");

    const relevantHeaders = [...headers.entries()]
      .filter(([key]) => key.toLowerCase() !== "authorization")
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, value]) => `${key.toLowerCase()}:${value}`)
      .join("|");

    const baseUrl = `${parsed.origin}${parsed.pathname}`;
    return `${method}|${baseUrl}|${sortedQuery}|${relevantHeaders}`;
  }

  private async waitForRateLimitWindow(routeKey: string): Promise<void> {
    const now = Date.now();
    const routeLimit = this.routeRateLimitUntilMs.get(routeKey) ?? 0;
    const nextAllowedAtMs = Math.max(this.globalRateLimitUntilMs, routeLimit);

    if (nextAllowedAtMs <= now) {
      return;
    }

    await sleep(nextAllowedAtMs - now);
  }

  private updateRateLimitState(headers: Headers, statusCode: number, routeKey: string): void {
    const delayMs = parseRateLimitDelayMs(headers);
    if (delayMs === undefined) {
      return;
    }

    const shouldUpdate = statusCode === 429 || isRateLimitExhausted(headers);
    if (!shouldUpdate) {
      return;
    }

    const updateUntil = Date.now() + delayMs;
    const scope = parseRateLimitScope(headers);

    if (scope === "global") {
      this.globalRateLimitUntilMs = Math.max(this.globalRateLimitUntilMs, updateUntil);
      return;
    }

    const currentRouteLimit = this.routeRateLimitUntilMs.get(routeKey) ?? 0;
    this.routeRateLimitUntilMs.set(routeKey, Math.max(currentRouteLimit, updateUntil));
  }

  private async parseResponseBody(response: Response): Promise<unknown> {
    if (response.status === 204) {
      return undefined;
    }

    const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";

    if (contentType.includes("application/json")) {
      try {
        return (await response.json()) as unknown;
      } catch {
        return undefined;
      }
    }

    const text = await response.text();
    if (!text) {
      return undefined;
    }

    try {
      return JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  }
}
