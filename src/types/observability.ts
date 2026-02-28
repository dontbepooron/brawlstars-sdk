import type { EndpointName, HttpMethod } from "./client.js";

/**
 * Event emitted before dispatching a request.
 */
export interface RequestStartEvent {
  requestId: string;
  endpoint: EndpointName;
  method: HttpMethod;
  url: string;
  attempt: number;
}

/**
 * Event emitted after receiving a successful or failed HTTP response.
 */
export interface RequestEndEvent {
  requestId: string;
  endpoint: EndpointName;
  method: HttpMethod;
  url: string;
  attempt: number;
  statusCode: number;
  durationMs: number;
}

/**
 * Event emitted when a request attempt fails.
 */
export interface RequestErrorEvent {
  requestId: string;
  endpoint: EndpointName;
  method: HttpMethod;
  url: string;
  attempt: number;
  willRetry: boolean;
  durationMs: number;
  error: Error;
}

/**
 * Listener functions for request lifecycle events.
 */
export interface ObservabilityListeners {
  requestStart?:
    | ((event: RequestStartEvent) => void | Promise<void>)
    | ReadonlyArray<(event: RequestStartEvent) => void | Promise<void>>
    | undefined;
  requestEnd?:
    | ((event: RequestEndEvent) => void | Promise<void>)
    | ReadonlyArray<(event: RequestEndEvent) => void | Promise<void>>
    | undefined;
  requestError?:
    | ((event: RequestErrorEvent) => void | Promise<void>)
    | ReadonlyArray<(event: RequestErrorEvent) => void | Promise<void>>
    | undefined;
}

/**
 * Adapter contract for optional metrics backends.
 */
export interface MetricsAdapter {
  onRequestStart?(event: RequestStartEvent): void;
  onRequestEnd?(event: RequestEndEvent): void;
  onRequestError?(event: RequestErrorEvent): void;
}

/**
 * Observability configuration passed to the client.
 */
export interface ObservabilityOptions {
  listeners?: ObservabilityListeners | undefined;
  metrics?: MetricsAdapter | ReadonlyArray<MetricsAdapter> | undefined;
}
