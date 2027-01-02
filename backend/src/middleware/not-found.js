/**
 * Catch-all for requests that matched no route.
 *
 * Produces the standard error envelope with status 404 and code NOT_FOUND.
 * It distinguishes requests under a known API version from everything else
 * only in the message, so clients get a helpful hint without leaking routes:
 *
 *   GET /api/v1/nope    -> "Route not found: GET /api/v1/nope"
 *   GET /nope           -> "Route not found: GET /nope"
 *   GET /api/v2/nope    -> "Route not found: GET /api/v2/nope (supported API version: /api/v1)"
 */
import { ApiError, ErrorCode, HttpStatus } from "../core/index.js";

const API_VERSION_PATTERN = /^\/api\/v(\d+)(?:\/|$)/;
const API_ROOT_PATTERN = /^\/api(?:\/|$)/;

export function createNotFound(options = {}) {
  const supportedPrefix = options.apiPrefix ?? "/api/v1";

  return function notFound(request, response, next) {
    const url = request.originalUrl;
    const pathname = request.path ?? url;
    let message = `Route not found: ${request.method} ${url}`;

    const versionMatch = API_VERSION_PATTERN.exec(pathname);
    if (versionMatch && !pathname.startsWith(supportedPrefix)) {
      message = `Route not found: ${request.method} ${url} (supported API version: ${supportedPrefix})`;
    } else if (
      API_ROOT_PATTERN.test(pathname) &&
      !pathname.startsWith(supportedPrefix)
    ) {
      message = `Route not found: ${request.method} ${url} (API endpoints are under ${supportedPrefix})`;
    }

    next(
      new ApiError(HttpStatus.NOT_FOUND, message, {
        code: ErrorCode.NOT_FOUND,
      }),
    );
  };
}

export const notFound = createNotFound();
export default notFound;
