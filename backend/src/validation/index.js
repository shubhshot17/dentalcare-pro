/**
 * Validator registry.
 *
 * A validator is a function `(input) => { valid, errors, data }`. The
 * existing form validators (`validateAppointmentRequest`,
 * `validateContactEnquiry`) follow this shape and are wrapped here. The
 * request-validation middleware looks validators up by name, so route files
 * stay declarative:
 *
 *   router.post("/", validate({ body: "contactEnquiry" }), controller.handle);
 *
 * Business endpoints are not implemented yet; the two existing validators
 * remain registered for when their routes are added. To add a validator,
 * export it from a module here and register it in `validators`.
 */
import { validateAppointmentRequest } from "./appointments.validation.js";
import { validateContactEnquiry } from "./contact.validation.js";

/**
 * Wrap a validator function as a named registry entry.
 * @param {(input: unknown) => { valid: boolean, errors: Record<string, string>, data: unknown }} validate
 */
function entry(validate) {
  return { validate };
}

export const validators = {
  appointmentRequest: entry(validateAppointmentRequest),
  contactEnquiry: entry(validateContactEnquiry),
};

/** Resolve a validator by name, or by passing a validator function directly. */
export function resolveValidator(validator) {
  if (typeof validator === "function") {
    return entry(validator);
  }

  if (typeof validator === "string" && validators[validator]) {
    return validators[validator];
  }

  throw new Error(
    `Unknown validator "${String(validator)}". Register it in src/validation/index.js.`,
  );
}

export { validateAppointmentRequest, validateContactEnquiry };
