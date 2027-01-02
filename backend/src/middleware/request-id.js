/**
 * Request ID middleware.
 *
 * Assigns every request a correlation ID (`request.id`) and echoes it back in
 * the `X-Request-Id` response header and the response `meta.requestId`.
 * A client-supplied `X-Request-Id` is reused when it is a safe token, so a
 * gateway or browser can correlate logs across services.
 */
import { randomUUID } from "node:crypto";

export const REQUEST_ID_HEADER = "x-request-id";

/** Only accept a client-supplied ID that looks like a safe opaque token. */
const SAFE_REQUEST_ID = /^[A-Za-z0-9._-]{8,128}$/;

export function requestId(request, response, next) {
  const headerValue = request.get(REQUEST_ID_HEADER);
  const id =
    headerValue && SAFE_REQUEST_ID.test(headerValue)
      ? headerValue
      : randomUUID();

  request.id = id;
  response.setHeader("X-Request-Id", id);
  next();
}

export default requestId;
