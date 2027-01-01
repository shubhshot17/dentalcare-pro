import {
  CONTACT_PHONE_PATTERN,
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
  PHONE_MAX_LENGTH,
  PHONE_MIN_DIGITS,
} from "./shared.js";

/** Slug sets mirrored from frontend/src/data/*.ts (the form validates against these). */
export const SERVICE_SLUGS = [
  "general-dentistry",
  "cosmetic-dentistry",
  "dental-implants",
  "root-canal-treatment",
  "orthodontics",
  "teeth-whitening",
  "dental-crowns-and-bridges",
  "pediatric-dentistry",
  "gum-care",
  "emergency-dental-care",
];

export const DOCTOR_SLUGS = [
  "maya-chen",
  "julian-patel",
  "sofia-alvarez",
  "elise-morgan",
  "noah-williams",
  "aisha-rahman",
];

export const APPOINTMENT_TIME_SLOTS = [
  "09:00",
  "10:30",
  "13:00",
  "14:30",
  "16:00",
];

function isDateString(value) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
  );
}

function todayLocalDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Mirrors the client-side Zod rules in frontend/src/pages/AppointmentsPage.tsx.
 * `preferredDate` is a date-only value and is compared against the server's
 * local today date (same rule the browser applies against its own local date).
 */
export function validateAppointmentRequest(input) {
  const errors = {};
  const fullName =
    typeof input.fullName === "string" ? input.fullName.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const phone = typeof input.phone === "string" ? input.phone.trim() : "";
  const serviceSlug =
    typeof input.serviceSlug === "string" ? input.serviceSlug : "";
  const doctorSlug =
    typeof input.doctorSlug === "string" ? input.doctorSlug : "";
  const preferredDate =
    typeof input.preferredDate === "string" ? input.preferredDate : "";
  const preferredTime =
    typeof input.preferredTime === "string" ? input.preferredTime : "";

  if (fullName.length < 2 || fullName.length > NAME_MAX_LENGTH) {
    errors.fullName = "Enter your full name (2–100 characters).";
  }

  if (
    email.length === 0 ||
    email.length > EMAIL_MAX_LENGTH ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    errors.email = "Enter a valid email address.";
  }

  if (
    phone.length < 7 ||
    phone.length > PHONE_MAX_LENGTH ||
    !CONTACT_PHONE_PATTERN.test(phone) ||
    (phone.match(/\d/g)?.length ?? 0) < PHONE_MIN_DIGITS
  ) {
    errors.phone = "Enter a valid phone number with at least 7 digits.";
  }

  if (!SERVICE_SLUGS.includes(serviceSlug)) {
    errors.serviceSlug = "Choose a dental service.";
  }

  if (!DOCTOR_SLUGS.includes(doctorSlug)) {
    errors.doctorSlug = "Choose a preferred doctor.";
  }

  if (!isDateString(preferredDate) || preferredDate < todayLocalDateString()) {
    errors.preferredDate = "Choose today or a future date.";
  }

  if (!APPOINTMENT_TIME_SLOTS.includes(preferredTime)) {
    errors.preferredTime = "Choose a preferred time.";
  }

  const valid = Object.keys(errors).length === 0;

  return {
    valid,
    errors,
    data: valid
      ? {
          fullName,
          email,
          phone,
          serviceSlug,
          doctorSlug,
          preferredDate,
          preferredTime,
        }
      : null,
  };
}
