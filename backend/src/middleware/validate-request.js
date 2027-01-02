/**
 * Request validation middleware.
 *
 * Validates `body`, `query` and/or `params` against named validators from
 * `src/validation/index.js` BEFORE the controller runs. On success the
 * validator's normalised `data` replaces the raw input on the request:
 *
 *   request.body   -> normalised body data
 *   request.query  -> normalised query data (as res.locals.validatedQuery;
 *                     request.query itself stays the raw Express object
 *                     because Express 5 makes it a read-only getter)
 *   request.params -> normalised params data (request.params is read-only
 *                     too; use res.locals.validatedParams)
 *
 * On failure the middleware throws an `ApiError` with status 422,
 * code `VALIDATION_ERROR`, and a `fields` map, which the central error
 * handler turns into the standard error envelope.
 *
 * Usage (no business routes exist yet — this is the pattern to follow):
 *
 *   import { validate } from "../middleware/validate-request.js";
 *   router.post("/", validate({ body: "contactEnquiry" }), healthController...)
 *
 * @param {{ body?: string | Function, query?: string | Function, params?: string | Function }} schemas
 */
import { ApiError, ErrorCode, HttpStatus } from "../core/index.js";
import { resolveValidator } from "../validation/index.js";

const sources = ["params", "query", "body"];

export function validate(schemas = {}) {
  const configured = sources.filter((source) => schemas[source] !== undefined);

  for (const source of configured) {
    // Resolve eagerly so a typo in a validator name fails at boot, not at request time.
    resolveValidator(schemas[source]);
  }

  return function validateRequest(request, response, next) {
    const fields = {};
    const validated = {};

    for (const source of configured) {
      const { validate } = resolveValidator(schemas[source]);
      const input = request[source] ?? {};
      const result = validate(input);

      if (
        !result ||
        typeof result !== "object" ||
        typeof result.valid !== "boolean"
      ) {
        next(
          new Error(`Validator for "${source}" returned an unexpected result.`),
        );
        return;
      }

      if (!result.valid) {
        const errors =
          result.errors && typeof result.errors === "object"
            ? result.errors
            : {};
        if (Object.keys(errors).length === 0) {
          fields[source] = "Invalid value.";
        } else {
          for (const [field, message] of Object.entries(errors)) {
            fields[field] = String(message);
          }
        }
        continue;
      }

      validated[source] = result.data;
    }

    if (Object.keys(fields).length > 0) {
      next(
        new ApiError(
          HttpStatus.UNPROCESSABLE_ENTITY,
          "Please correct the highlighted fields.",
          {
            code: ErrorCode.VALIDATION_ERROR,
            fields,
          },
        ),
      );
      return;
    }

    if ("body" in validated) {
      // `request.body` is a plain property in Express 5 and can be replaced.
      request.body = validated.body;
    }
    if ("query" in validated) {
      response.locals.validatedQuery = validated.query;
    }
    if ("params" in validated) {
      response.locals.validatedParams = validated.params;
    }
    response.locals.validated = validated;

    next();
  };
}

export default validate;
