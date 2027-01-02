/**
 * Centralised error handler.
 *
 * Every error that reaches Express (thrown in a controller or service,
 * passed to `next()`, or raised by middleware such as body-parser) ends up
 * here and is turned into the standard error envelope:
 *
 *   { success: false, error: { code, message, fields?, details? }, meta: { requestId } }
 *
 * Rules:
 *   - `ApiError` is sent to the client as-is (status, code, message, fields).
 *   - Known Express/body-parser errors are mapped to a consistent status:
 *       entity.parse.failed       -> 400 INVALID_JSON
 *       entity.too.large          -> 413 PAYLOAD_TOO_LARGE
 *       encoding.unsupported      -> 415 UNSUPPORTED_MEDIA_TYPE
 *       charset.unsupported       -> 415 UNSUPPORTED_MEDIA_TYPE
 *   - Anything else is an unexpected failure: logged with its stack and
 *     returned as a generic 500 so internals never leak to clients.
 *   - A response that already started streaming is handed back to Express'
 *     default handler, which closes the connection.
 */
import {
  ApiError,
  ErrorCode,
  HttpStatus,
  HTTP_STATUS_TEXT,
  buildErrorBody,
  isErrorStatus,
  isHttpStatus,
} from "../core/index.js";
import { DatabaseError } from "../database/errors.js";
import { log } from "../utils/logger.js";

/** body-parser / Express error types that have a well-defined status. */
const KNOWN_ERRORS = {
  "entity.parse.failed": {
    status: HttpStatus.BAD_REQUEST,
    code: ErrorCode.INVALID_JSON,
    message: "Invalid JSON request body",
  },
  "entity.too.large": {
    status: HttpStatus.PAYLOAD_TOO_LARGE,
    code: ErrorCode.PAYLOAD_TOO_LARGE,
    message: "Request body is too large",
  },
  "encoding.unsupported": {
    status: HttpStatus.UNSUPPORTED_MEDIA_TYPE,
    code: ErrorCode.UNSUPPORTED_MEDIA_TYPE,
    message: "Unsupported request body encoding",
  },
  "charset.unsupported": {
    status: HttpStatus.UNSUPPORTED_MEDIA_TYPE,
    code: ErrorCode.UNSUPPORTED_MEDIA_TYPE,
    message: "Unsupported request body character set",
  },
};

/**
 * Work out what to send to the client and what to log for any error.
 */
export function describeError(error) {
  // 1. Intentional API errors.
  if (error instanceof ApiError || error?.isApiError) {
    return {
      status: error.status,
      code: error.code,
      message: error.message,
      fields: error.fields,
      details: error.details,
      headers: error.headers,
      unexpected: false,
    };
  }

  // 2. Known body-parser / Express errors.
  const known = error?.type && KNOWN_ERRORS[error.type];
  if (known) {
    return {
      status: known.status,
      code: known.code,
      message: known.message,
      unexpected: false,
    };
  }

  // 3. Anything carrying an explicit 4xx status (e.g. legacy middleware).
  const status = Number(error?.status ?? error?.statusCode);
  if (
    isErrorStatus(status) &&
    status < 500 &&
    !(error instanceof DatabaseError)
  ) {
    return {
      status,
      code:
        error.code && typeof error.code === "string" ? error.code : undefined,
      message:
        error.expose === false
          ? (HTTP_STATUS_TEXT[status] ?? "Request failed")
          : error.message,
      unexpected: false,
    };
  }

  // 4. Everything else: an unexpected server-side failure.
  return {
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    code:
      error instanceof DatabaseError
        ? ErrorCode.SERVICE_UNAVAILABLE
        : ErrorCode.INTERNAL_SERVER_ERROR,
    message:
      error instanceof DatabaseError
        ? "The service is temporarily unavailable."
        : "Internal server error",
    unexpected: true,
  };
}

/**
 * Express error-handling middleware (must keep four parameters).
 */
export function errorHandler(error, request, response, next) {
  if (response.headersSent) {
    next(error);
    return;
  }

  const described = describeError(error);
  const status = isHttpStatus(described.status)
    ? described.status
    : HttpStatus.INTERNAL_SERVER_ERROR;
  const requestId = request.id ?? null;
  const logFields = {
    requestId,
    method: request.method,
    path: request.originalUrl,
    status,
    code: described.code,
  };

  if (described.unexpected) {
    log.error("request failed with an unexpected error", {
      ...logFields,
      error: error?.message ?? String(error),
      stack: error?.stack,
    });
  } else if (status >= 500) {
    log.error("request failed", logFields);
  } else {
    log.debug("request rejected", logFields);
  }

  const body = buildErrorBody(
    {
      code: described.code,
      message: described.message,
      ...(described.fields ? { fields: described.fields } : {}),
      ...(described.details !== undefined
        ? { details: described.details }
        : {}),
    },
    request,
  );

  if (described.headers) {
    for (const [name, value] of Object.entries(described.headers)) {
      response.setHeader(name, value);
    }
  }

  response.status(status).json(body);
}

export default errorHandler;
