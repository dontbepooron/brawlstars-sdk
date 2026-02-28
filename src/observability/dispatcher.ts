import type {
  MetricsAdapter,
  ObservabilityListeners,
  RequestEndEvent,
  RequestErrorEvent,
  RequestStartEvent,
} from "../types/observability.js";

interface NormalizedListeners {
  requestStart: ReadonlyArray<(event: RequestStartEvent) => void | Promise<void>>;
  requestEnd: ReadonlyArray<(event: RequestEndEvent) => void | Promise<void>>;
  requestError: ReadonlyArray<(event: RequestErrorEvent) => void | Promise<void>>;
}

function toArray<T>(
  value: T | ReadonlyArray<T> | undefined,
): ReadonlyArray<T> {
  if (value === undefined) {
    return [];
  }

  if (Array.isArray(value)) {
    return value as ReadonlyArray<T>;
  }

  return [value as T];
}

/**
 * Event dispatcher used by the HTTP core.
 */
export class ObservabilityDispatcher {
  private readonly listeners: NormalizedListeners;
  private readonly metrics: ReadonlyArray<MetricsAdapter>;

  public constructor(
    listeners: ObservabilityListeners | undefined,
    metrics: MetricsAdapter | ReadonlyArray<MetricsAdapter> | undefined,
  ) {
    this.listeners = {
      requestStart: toArray(listeners?.requestStart),
      requestEnd: toArray(listeners?.requestEnd),
      requestError: toArray(listeners?.requestError),
    };
    this.metrics = toArray(metrics);
  }

  /**
   * Emit a request-start event.
   */
  public async emitRequestStart(event: RequestStartEvent): Promise<void> {
    for (const listener of this.listeners.requestStart) {
      await listener(event);
    }

    for (const adapter of this.metrics) {
      adapter.onRequestStart?.(event);
    }
  }

  /**
   * Emit a request-end event.
   */
  public async emitRequestEnd(event: RequestEndEvent): Promise<void> {
    for (const listener of this.listeners.requestEnd) {
      await listener(event);
    }

    for (const adapter of this.metrics) {
      adapter.onRequestEnd?.(event);
    }
  }

  /**
   * Emit a request-error event.
   */
  public async emitRequestError(event: RequestErrorEvent): Promise<void> {
    for (const listener of this.listeners.requestError) {
      await listener(event);
    }

    for (const adapter of this.metrics) {
      adapter.onRequestError?.(event);
    }
  }
}
