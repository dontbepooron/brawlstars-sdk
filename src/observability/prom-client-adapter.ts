import type {
  RequestEndEvent,
  RequestErrorEvent,
  RequestStartEvent,
  MetricsAdapter,
} from "../types/observability.js";

interface CounterLike {
  inc(labels?: Record<string, string | number>, value?: number): void;
}

interface HistogramLike {
  observe(labels: Record<string, string | number>, value: number): void;
}

/**
 * Minimal prom-client compatible adapter contract.
 */
export interface PromClientAdapterOptions {
  requestsStarted?: CounterLike;
  requestsCompleted?: CounterLike;
  requestsFailed?: CounterLike;
  requestDurationMs?: HistogramLike;
}

/**
 * Create a metrics adapter for projects already using `prom-client`.
 */
export function createPromClientAdapter(options: PromClientAdapterOptions): MetricsAdapter {
  return {
    onRequestStart(event: RequestStartEvent): void {
      options.requestsStarted?.inc({
        endpoint: event.endpoint,
        method: event.method,
      });
    },
    onRequestEnd(event: RequestEndEvent): void {
      options.requestsCompleted?.inc({
        endpoint: event.endpoint,
        method: event.method,
        statusCode: event.statusCode,
      });
      options.requestDurationMs?.observe(
        {
          endpoint: event.endpoint,
          method: event.method,
          statusCode: event.statusCode,
        },
        event.durationMs,
      );
    },
    onRequestError(event: RequestErrorEvent): void {
      options.requestsFailed?.inc({
        endpoint: event.endpoint,
        method: event.method,
        errorName: event.error.name,
      });
    },
  };
}
