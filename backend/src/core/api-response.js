/**
 * Centralised API response handling.
 *
 * Every successful response uses the same envelope:
 *
 *   { "success": true, "data": <payload>, "meta": { "requestId": "..." } }
 *
 * Every error response uses the same envelope:
 *
 *   {
 *     "success": false,
 *     "error": {
 *       "code": "VALIDATION_ERROR",
 *       "message": "Please correct the highlighted fields.",
 *       "fields": { "email": "..." },   // optional, for validation errors
 *       "details": [ ... ]              // optional, extra client-safe context
 *     },
 *     "meta": { "requestId": "..." }
 *   }
 *
 * Controllers should send responses with `sendSuccess` / `sendNoContent`.
 * Errors are thrown as `ApiError` and shaped by the error handler, which
 * uses `buildErrorBody` from this module.
 */
import { HttpStatus, HTTP_STATUS_TEXT, isHttpStatus } from "./http-status.js";
import { defaultErrorCodeFor } from "./api-error.js";

/** Meta included in every response. */
function buildMeta(request, extra) {
  return {
    requestId: request?.id ?? null,
    ...(extra ?? {}),
  };
}

/** Build (but do not send) a success envelope. */
export function buildSuccessBody(data, meta = {}) {
  return { success: true, data, meta };
}

/** Build (but do not send) an error envelope. */
export function buildErrorBody(error, request) {
  const body = {
    success: false,
    error,
  };

  const meta = buildMeta(request);
  if (meta.requestId) {
    body.meta = meta;
  }

  return body;
}

/**
 * Send a success response through the standard envelope.
 *
 * @param {import('express').Response} response
 * @param {unknown} data
 * @param {{ status?: number, meta?: Record<string, unknown> }} [options]
 * @returns {import('express').Response}
 */
export function sendSuccess(response, data, options = {}) {
  const status = options.status ?? HttpStatus.OK;

  if (!isHttpStatus(status)) {
    throw new TypeError(
      `sendSuccess received an invalid HTTP status: ${status}`,
    );
  }

  const meta = buildMeta(response.req, options.meta);

  // 204 must not carry a body.
  if (status === HttpStatus.NO_CONTENT) {
    return response.status(status).end();
  }

  return response.status(status).json(buildSuccessBody(data, meta));
}

/** Send a 204 No Content response (no body). */
export function sendNoContent(response) {
  return sendSuccess(response, undefined, { status: HttpStatus.NO_CONTENT });
}

/**
 * Send an error response through the standard envelope.
 *
 * Used by the error handler and available to anything that needs to end a
 * request with an error directly (e.g. the not-found middleware).
 *
 * @param {import('express').Response} response
 * @param {number} status
 * @param {string} message
 * @param {{ code?: string, fields?: Record<string, string>, details?: unknown, headers?: Record<string, string> }} [options]
 */
export function sendError(response, status, message, options = {}) {
  const statusCode =
    isHttpStatus(status) && status >= 400
      ? status
      : HttpStatus.INTERNAL_SERVER_ERROR;
  const error = {
    code: options.code ?? defaultErrorCodeFor(statusCode),
    message,
  };

  if (options.fields && Object.keys(options.fields).length > 0) {
    error.fields = options.fields;
  }

  if (options.details !== undefined) {
    error.details = options.details;
  }

  if (options.headers) {
    for (const [name, value] of Object.entries(options.headers)) {
      response.setHeader(name, value);
    }
  }

  return response.status(statusCode).json(buildErrorBody(error, response.req));
}

export { HttpStatus, HTTP_STATUS_TEXT };
export default sendSuccess;
