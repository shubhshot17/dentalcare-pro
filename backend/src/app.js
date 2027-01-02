/**
 * Express application.
 *
 * `createApp(config, options)` assembles the middleware pipeline and routes
 * for a given config, so tests can build an app with any configuration
 * (CORS allowlist, body limit, logging, database handle) without mutating
 * process-wide state. The default export is the app for the process config
 * and is what `server.js` and the tests listen on.
 *
 * Middleware order (request flows top to bottom):
 *
 *   1. requestId          — correlation ID on every request/response
 *   2. helmet             — security headers
 *   3. cors               — allowlist from CORS_ORIGINS
 *   4. requestLogger      — one structured log line per response
 *   5. body parsers       — JSON with an explicit size limit
 *   6. /api/v1 router     — versioned API routes
 *   7. notFound           — unmatched requests become a 404 ApiError
 *   8. errorHandler       — every error becomes the standard error envelope
 *
 * Body parsing happens before routing so a malformed body is rejected with
 * 400 even on unknown routes (this order is relied on by the tests).
 */
import express from "express";
import { config as defaultConfig } from "./config/env.js";
import { buildCorsOptions } from "./config/cors.js";
import { requestId } from "./middleware/request-id.js";
import { createHelmet } from "./middleware/helmet.js";
import { createRequestLogger } from "./middleware/request-logger.js";
import { createBodyParsers } from "./middleware/body-parser.js";
import { createNotFound } from "./middleware/not-found.js";
import { errorHandler } from "./middleware/error-handler.js";
import v1Routes, { API_PREFIX } from "./routes/v1/index.js";
import cors from "cors";

/**
 * @param {ReturnType<import('./config/env.js').buildConfig>} [config]
 * @param {{ requestLogging?: boolean }} [options]
 */
export function createApp(config = defaultConfig, options = {}) {
  const app = express();
  const apiPrefix = config.apiPrefix ?? API_PREFIX;

  app.disable("x-powered-by");
  if (config.trustProxy !== false) {
    app.set("trust proxy", config.trustProxy);
  }

  app.use(requestId);
  app.use(createHelmet());
  app.use(cors(buildCorsOptions(config)));
  app.use(
    createRequestLogger({
      enabled: options.requestLogging ?? config.requestLogging,
    }),
  );
  app.use(createBodyParsers({ jsonBodyLimit: config.jsonBodyLimit }).json);

  // Versioned API: everything under /api/v1.
  app.use(apiPrefix, v1Routes);

  app.use(createNotFound({ apiPrefix }));
  app.use(errorHandler);

  return app;
}

const app = createApp();

export default app;
