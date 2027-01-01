import { CONTACT_PHONE_PATTERN } from "./shared.js";

/**
 * Mirrors the client-side Zod rules in frontend/src/pages/ContactPage.tsx so
 * the API rejects payloads the form would have rejected.
 */
export function validateContactEnquiry(input) {
  const errors = {};
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const phone = typeof input.phone === "string" ? input.phone.trim() : "";
  const message = typeof input.message === "string" ? input.message.trim() : "";

  if (name.length < 2 || name.length > 100) {
    errors.name = "Enter your name (2–100 characters).";
  }

  if (
    email.length === 0 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    errors.email = "Enter a valid email address.";
  }

  if (
    phone.length < 7 ||
    phone.length > 25 ||
    !CONTACT_PHONE_PATTERN.test(phone) ||
    (phone.match(/\d/g)?.length ?? 0) < 7
  ) {
    errors.phone = "Enter a valid phone number with at least 7 digits.";
  }

  if (message.length < 10 || message.length > 2000) {
    errors.message = "Message must be between 10 and 2,000 characters.";
  }

  const valid = Object.keys(errors).length === 0;

  return {
    valid,
    errors,
    data: valid ? { name, email, phone, message } : null,
  };
}
