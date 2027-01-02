/**
 * CORS configuration derived from `config.corsOrigins`.
 *
 * The allowlist comes from the `CORS_ORIGINS` environment variable
 * (comma-separated origins). Requests with no `Origin` header (same-origin
 * navigation, curl, server-to-server) are always allowed; requests from an
 * origin not on the list get no CORS headers, so browsers block the response.
 * The `cors` package throws an error only when a disallowed origin is passed
 * to `callback(err, ...)` — we pass `false`, which is the standard
 * "not allowed" signal.
 */
import cors from "cors";

const DEFAULT_METHODS = [
  "GET",
  "HEAD",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
  "OPTIONS",
];
const DEFAULT_ALLOWED_HEADERS = [
  "Accept",
  "Accept-Language",
  "Authorization",
  "Content-Type",
  "X-Requested-With",
  "X-Request-Id",
];
const DEFAULT_EXPOSED_HEADERS = ["X-Request-Id", "Retry-After"];

/**
 * @param {{ corsOrigins: string[] }} config
 * @returns {import('cors').CorsOptions}
 */
export function buildCorsOptions(config) {
  const allowedOrigins = [...config.corsOrigins];

  return {
    origin(origin, callback) {
      // No Origin header: not a cross-origin browser request.
      if (!origin) {
        callback(null, true);
        return;
      }

      callback(null, allowedOrigins.includes(origin));
    },
    methods: DEFAULT_METHODS,
    allowedHeaders: DEFAULT_ALLOWED_HEADERS,
    exposedHeaders: DEFAULT_EXPOSED_HEADERS,
    credentials: false,
    maxAge: 600, // preflight cache: 10 minutes
    optionsSuccessStatus: 204,
  };
}

export default buildCorsOptions;
