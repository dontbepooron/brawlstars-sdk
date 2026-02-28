import type { EventRotationResponse } from "../types/api.js";
import type { GetEventRotationOptions } from "../types/method-options.js";
import type { HttpClient } from "../internal/http-client.js";
import { endpointParsers } from "../internal/response-parsers.js";

/**
 * Events endpoint group.
 */
export class EventsResource {
  public constructor(private readonly http: HttpClient) {}

  /**
   * Get currently active event rotation.
   */
  public getRotation(opts?: GetEventRotationOptions): Promise<EventRotationResponse> {
    return this.http.request({
      endpoint: "events.getRotation",
      method: "GET",
      path: "/events/rotation",
      options: opts,
      parser: endpointParsers["events.getRotation"],
    });
  }
}
