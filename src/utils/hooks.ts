import type {
  AfterResponseContext,
  BeforeRequestContext,
  ClientHooks,
  ErrorContext,
  RateLimitContext,
  HookFn,
} from "../types/client.js";

/**
 * Normalized hooks shape for internal iteration.
 */
export interface NormalizedHooks {
  beforeRequest: ReadonlyArray<HookFn<BeforeRequestContext>>;
  afterResponse: ReadonlyArray<HookFn<AfterResponseContext>>;
  onError: ReadonlyArray<HookFn<ErrorContext>>;
  onRateLimit: ReadonlyArray<HookFn<RateLimitContext>>;
}

function asArray<TContext>(
  hook: HookFn<TContext> | ReadonlyArray<HookFn<TContext>> | undefined,
): ReadonlyArray<HookFn<TContext>> {
  if (hook === undefined) {
    return [];
  }

  if (Array.isArray(hook)) {
    return hook as ReadonlyArray<HookFn<TContext>>;
  }

  return [hook as HookFn<TContext>];
}

/**
 * Convert optional hooks object into normalized arrays.
 */
export function normalizeHooks(hooks?: ClientHooks): NormalizedHooks {
  return {
    beforeRequest: asArray(hooks?.beforeRequest),
    afterResponse: asArray(hooks?.afterResponse),
    onError: asArray(hooks?.onError),
    onRateLimit: asArray(hooks?.onRateLimit),
  };
}

/**
 * Merge global and request-level hooks while preserving execution order.
 */
export function mergeHooks(globalHooks: NormalizedHooks, requestHooks?: ClientHooks): NormalizedHooks {
  const localHooks = normalizeHooks(requestHooks);

  return {
    beforeRequest: [...globalHooks.beforeRequest, ...localHooks.beforeRequest],
    afterResponse: [...globalHooks.afterResponse, ...localHooks.afterResponse],
    onError: [...globalHooks.onError, ...localHooks.onError],
    onRateLimit: [...globalHooks.onRateLimit, ...localHooks.onRateLimit],
  };
}
