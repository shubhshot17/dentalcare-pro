/**
 * Request logging middleware.
 *
 * Logs one structured line per completed request:
 *
 *   method, path, status, durationMs, requestId, ip, userAgent
 *
 * Logging is configured by `LOG_LEVEL` / `REQUEST_LOGGING`; tests run with
 * `LOG_LEVEL=silent` so the output stays clean. A request that fails before
 * the response finishes still gets a line (on "close") so nothing is lost.
 */
import { log } from "../utils/logger.js";

function clientAddress(request) {
  // `request.ip` honours the `trust proxy` setting, so this is the real
  // client behind a reverse proxy when TRUST_PROXY is configured correctly.
  return request.ip || request.socket?.remoteAddress || "unknown";
}

function logRequest(request, response, startedAt, finished) {
  const durationMs = Math.round(performance.now() - startedAt);
  const fields = {
    requestId: request.id ?? null,
    method: request.method,
    path: request.originalUrl,
    status: response.statusCode,
    durationMs,
    ip: clientAddress(request),
    userAgent: request.get("user-agent") ?? null,
  };

  // Never log bodies or headers: they may contain personal data from the
  // appointment and contact forms.
  if (response.statusCode >= 500) {
    log.error("request failed", fields);
  } else if (!finished) {
    log.warn("request closed before response finished", fields);
  } else {
    log.info("request completed", fields);
  }
}

export function createRequestLogger(options = {}) {
  const enabled = options.enabled ?? true;

  return function requestLogger(request, response, next) {
    if (!enabled) {
      next();
      return;
    }

    const startedAt = performance.now();
    let logged = false;

    response.on("finish", () => {
      logged = true;
      logRequest(request, response, startedAt, true);
    });

    response.on("close", () => {
      if (!logged) {
        logRequest(request, response, startedAt, response.writableFinished);
      }
    });

    next();
  };
}

export const requestLogger = createRequestLogger();
export default requestLogger;
