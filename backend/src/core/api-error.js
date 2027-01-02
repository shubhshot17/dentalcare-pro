import { HttpStatus, isErrorStatus } from "./http-status.js";

/**
 * Stable, machine-readable error codes returned in `error.code`.
 * Clients branch on these instead of on message text.
 */
export const ErrorCode = Object.freeze({
  BAD_REQUEST: "BAD_REQUEST",
  INVALID_JSON: "INVALID_JSON",
  VALIDATION_ERROR: "VALIDATION_ERROR",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  NOT_FOUND: "NOT_FOUND",
  METHOD_NOT_ALLOWED: "METHOD_NOT_ALLOWED",
  CONFLICT: "CONFLICT",
  PAYLOAD_TOO_LARGE: "PAYLOAD_TOO_LARGE",
  UNSUPPORTED_MEDIA_TYPE: "UNSUPPORTED_MEDIA_TYPE",
  TOO_MANY_REQUESTS: "TOO_MANY_REQUESTS",
  NOT_IMPLEMENTED: "NOT_IMPLEMENTED",
  SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE",
  INTERNAL_SERVER_ERROR: "INTERNAL_SERVER_ERROR",
});

/** Default error code for an HTTP status when none was given explicitly. */
export function defaultErrorCodeFor(status) {
  switch (status) {
    case HttpStatus.BAD_REQUEST:
      return ErrorCode.BAD_REQUEST;
    case HttpStatus.UNAUTHORIZED:
      return ErrorCode.UNAUTHORIZED;
    case HttpStatus.FORBIDDEN:
      return ErrorCode.FORBIDDEN;
    case HttpStatus.NOT_FOUND:
      return ErrorCode.NOT_FOUND;
    case HttpStatus.METHOD_NOT_ALLOWED:
      return ErrorCode.METHOD_NOT_ALLOWED;
    case HttpStatus.CONFLICT:
      return ErrorCode.CONFLICT;
    case HttpStatus.PAYLOAD_TOO_LARGE:
      return ErrorCode.PAYLOAD_TOO_LARGE;
    case HttpStatus.UNSUPPORTED_MEDIA_TYPE:
      return ErrorCode.UNSUPPORTED_MEDIA_TYPE;
    case HttpStatus.TOO_MANY_REQUESTS:
      return ErrorCode.TOO_MANY_REQUESTS;
    case HttpStatus.UNPROCESSABLE_ENTITY:
      return ErrorCode.VALIDATION_ERROR;
    case HttpStatus.NOT_IMPLEMENTED:
      return ErrorCode.NOT_IMPLEMENTED;
    case HttpStatus.SERVICE_UNAVAILABLE:
      return ErrorCode.SERVICE_UNAVAILABLE;
    default:
      return status >= 500
        ? ErrorCode.INTERNAL_SERVER_ERROR
        : ErrorCode.BAD_REQUEST;
  }
}

/**
 * An error that is safe to send to API clients.
 *
 * Anything thrown that is NOT an ApiError is treated as an unexpected
 * server-side failure: the error handler logs it and returns a generic 500,
 * so internal details never leak. To return a specific error to a client,
 * throw (or pass to `next`) an ApiError:
 *
 *   throw new ApiError(HttpStatus.NOT_FOUND, "Appointment not found", { code: "APPOINTMENT_NOT_FOUND" });
 *
 * @param {number} status HTTP status code (4xx or 5xx)
 * @param {string} message Client-safe message
 * @param {{ code?: string, fields?: Record<string, string>, details?: unknown, headers?: Record<string, string> }} [options]
 */
export class ApiError extends Error {
  constructor(status, message, options = {}) {
    super(message);
    this.name = "ApiError";
    this.status = isErrorStatus(status)
      ? status
      : HttpStatus.INTERNAL_SERVER_ERROR;
    this.code = options.code ?? defaultErrorCodeFor(this.status);
    this.fields = options.fields;
    this.details = options.details;
    this.headers = options.headers;
    /** True so the error handler and logs can tell intentional errors apart. */
    this.isApiError = true;
    /** Expected errors are not logged as server faults. */
    this.expose = this.status < 500;
  }

  static badRequest(message = "Bad request", options) {
    return new ApiError(HttpStatus.BAD_REQUEST, message, options);
  }

  static unauthorized(message = "Authentication is required.", options) {
    return new ApiError(HttpStatus.UNAUTHORIZED, message, options);
  }

  static forbidden(
    message = "You do not have permission to do that.",
    options,
  ) {
    return new ApiError(HttpStatus.FORBIDDEN, message, options);
  }

  static notFound(message = "The requested resource was not found.", options) {
    return new ApiError(HttpStatus.NOT_FOUND, message, options);
  }

  static methodNotAllowed(message = "Method not allowed.", options) {
    return new ApiError(HttpStatus.METHOD_NOT_ALLOWED, message, options);
  }

  static conflict(
    message = "The request conflicts with an existing resource.",
    options,
  ) {
    return new ApiError(HttpStatus.CONFLICT, message, options);
  }

  static payloadTooLarge(message = "Request body is too large.", options) {
    return new ApiError(HttpStatus.PAYLOAD_TOO_LARGE, message, options);
  }

  static unsupportedMediaType(message = "Unsupported media type.", options) {
    return new ApiError(HttpStatus.UNSUPPORTED_MEDIA_TYPE, message, options);
  }

  static unprocessable(
    message = "Please correct the highlighted fields.",
    options,
  ) {
    return new ApiError(HttpStatus.UNPROCESSABLE_ENTITY, message, options);
  }

  static serviceUnavailable(
    message = "The service is temporarily unavailable.",
    options,
  ) {
    return new ApiError(HttpStatus.SERVICE_UNAVAILABLE, message, options);
  }

  static notImplemented(
    message = "This endpoint is not implemented yet.",
    options,
  ) {
    return new ApiError(HttpStatus.NOT_IMPLEMENTED, message, options);
  }

  static internal(message = "Internal server error.", options) {
    return new ApiError(HttpStatus.INTERNAL_SERVER_ERROR, message, options);
  }
}

export default ApiError;
