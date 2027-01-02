/**
 * Demonstration seed data for DentalCare Pro.
 *
 * Doctors, services, and the core clinic details are NOT defined here: they
 * come from `shared/demo-content.mjs`, the same module the frontend renders,
 * so the database and the public site can never drift apart.
 *
 * This module only adds the sample records the frontend does not have:
 * appointment requests, contact enquiries, and demonstration-only settings.
 *
 * Rules for everything in this file:
 *   - Clearly fictional. Names are generic labels ("Sample Demo Patient A"),
 *     emails use the reserved .example domain, phone numbers use the
 *     fictional 555-0100 range.
 *   - No patient reviews, no real-looking identities, no real personal data.
 *   - Stable references (DEMO-...) so the seed can find its own rows again.
 */
import {
  DEMO_DATA_REFERENCE_PREFIX,
  DEMO_RECORD_LABEL,
  demoClinicDetails,
} from "../../../shared/demo-content.mjs";

/**
 * Prefix a demo code with the reserved reference prefix, e.g. `DEMO-APT-001`.
 * Sample appointment references are limited to 8–24 characters by the schema.
 */
function demoReference(code) {
  return `${DEMO_DATA_REFERENCE_PREFIX}${code}`;
}

/**
 * Build a calendar date relative to the day the seed runs, so the sample
 * appointments stay "upcoming" (and pass the appointment form's future-date
 * rule) no matter when the database is seeded.
 */
function relativeDate(daysFromToday, today = new Date()) {
  const date = new Date(
    Date.UTC(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + daysFromToday,
    ),
  );
  return date.toISOString().slice(0, 10);
}

/**
 * Reference codes for the sample appointments. Kept in a table so `seed.js`
 * can report which references already existed before it runs.
 */
export const SAMPLE_APPOINTMENT_REFERENCES = {
  openRequest: demoReference("APT-001"),
  confirmed: demoReference("APT-002"),
  completed: demoReference("APT-003"),
  cancelled: demoReference("APT-004"),
  pending: demoReference("APT-005"),
};

/**
 * Sample appointment requests.
 *
 * Statuses cover the admin lifecycle (pending, confirmed, completed,
 * cancelled). `daysFromToday` is relative to the seed run date.
 */
export function buildSampleAppointments(today = new Date()) {
  return [
    {
      reference: SAMPLE_APPOINTMENT_REFERENCES.openRequest,
      patientName: `${DEMO_RECORD_LABEL} Patient A`,
      patientEmail: "demo.patient.a@example.com",
      patientPhone: "+1 555 555-0101",
      serviceSlug: "general-dentistry",
      doctorSlug: "maya-chen",
      preferredDate: relativeDate(3, today),
      preferredTime: "09:00",
      status: "pending",
      notes:
        "DEMONSTRATION DATA — sample appointment request created by the demo seed. Not a real booking.",
      adminNotes: "",
    },
    {
      reference: SAMPLE_APPOINTMENT_REFERENCES.confirmed,
      patientName: `${DEMO_RECORD_LABEL} Patient B`,
      patientEmail: "demo.patient.b@example.com",
      patientPhone: "+1 555 555-0102",
      serviceSlug: "teeth-whitening",
      doctorSlug: "sofia-alvarez",
      preferredDate: relativeDate(5, today),
      preferredTime: "10:30",
      status: "confirmed",
      notes:
        "DEMONSTRATION DATA — sample appointment request created by the demo seed. Not a real booking.",
      adminNotes:
        "DEMONSTRATION DATA — confirmed by the seed to show the confirmed state.",
      confirmedAt: "now",
      completedAt: null,
      cancelledAt: null,
    },
    {
      reference: SAMPLE_APPOINTMENT_REFERENCES.completed,
      patientName: `${DEMO_RECORD_LABEL} Patient C`,
      patientEmail: "demo.patient.c@example.com",
      patientPhone: "+1 555 555-0103",
      serviceSlug: "gum-care",
      doctorSlug: "aisha-rahman",
      preferredDate: relativeDate(-14, today),
      preferredTime: "13:00",
      status: "completed",
      notes:
        "DEMONSTRATION DATA — sample appointment request created by the demo seed. Not a real booking.",
      adminNotes:
        "DEMONSTRATION DATA — marked completed by the seed to show the completed state.",
      confirmedAt: "now",
      completedAt: "now",
      cancelledAt: null,
    },
    {
      reference: SAMPLE_APPOINTMENT_REFERENCES.cancelled,
      patientName: `${DEMO_RECORD_LABEL} Patient D`,
      patientEmail: "demo.patient.d@example.com",
      patientPhone: "+1 555 555-0104",
      serviceSlug: "orthodontics",
      doctorSlug: "noah-williams",
      preferredDate: relativeDate(-7, today),
      preferredTime: "14:30",
      status: "cancelled",
      notes:
        "DEMONSTRATION DATA — sample appointment request created by the demo seed. Not a real booking.",
      adminNotes:
        "DEMONSTRATION DATA — cancelled by the seed to show the cancelled state.",
      confirmedAt: null,
      completedAt: null,
      cancelledAt: "now",
    },
    {
      reference: SAMPLE_APPOINTMENT_REFERENCES.pending,
      patientName: `${DEMO_RECORD_LABEL} Patient E`,
      patientEmail: "demo.patient.e@example.com",
      patientPhone: "+1 555 555-0105",
      serviceSlug: "pediatric-dentistry",
      doctorSlug: "elise-morgan",
      preferredDate: relativeDate(8, today),
      preferredTime: "16:00",
      status: "pending",
      notes:
        "DEMONSTRATION DATA — sample appointment request created by the demo seed. Not a real booking.",
      adminNotes: "",
    },
  ];
}

export const SAMPLE_CONTACT_REFERENCES = {
  new: demoReference("CON-001"),
  read: demoReference("CON-002"),
  replied: demoReference("CON-003"),
  archived: demoReference("CON-004"),
};

/**
 * Sample contact enquiries. Statuses cover the admin lifecycle
 * (new, read, replied, archived).
 */
export const sampleContactEnquiries = [
  {
    reference: SAMPLE_CONTACT_REFERENCES.new,
    name: `${DEMO_RECORD_LABEL} Enquiry A`,
    email: "demo.enquiry.a@example.com",
    phone: "+1 555 555-0201",
    message:
      "DEMONSTRATION DATA — sample contact enquiry created by the demo seed. I would like to ask about scheduling a routine check-up; this is not a real message from a real person.",
    status: "new",
    handledAt: null,
  },
  {
    reference: SAMPLE_CONTACT_REFERENCES.read,
    name: `${DEMO_RECORD_LABEL} Enquiry B`,
    email: "demo.enquiry.b@example.com",
    phone: "+1 555 555-0202",
    message:
      "DEMONSTRATION DATA — sample contact enquiry created by the demo seed. Could you share more information about cosmetic dentistry options? This is fictional sample content only.",
    status: "read",
    handledAt: "now",
  },
  {
    reference: SAMPLE_CONTACT_REFERENCES.replied,
    name: `${DEMO_RECORD_LABEL} Enquiry C`,
    email: "demo.enquiry.c@example.com",
    phone: "+1 555 555-0203",
    message:
      "DEMONSTRATION DATA — sample contact enquiry created by the demo seed. I have a question about gum care and would appreciate some general guidance. Fictional sample only.",
    status: "replied",
    handledAt: "now",
  },
  {
    reference: SAMPLE_CONTACT_REFERENCES.archived,
    name: `${DEMO_RECORD_LABEL} Enquiry D`,
    email: "demo.enquiry.d@example.com",
    phone: "+1 555 555-0204",
    message:
      "DEMONSTRATION DATA — sample contact enquiry created by the demo seed. Please treat this as an archived demonstration message for admin training. No real person sent this.",
    status: "archived",
    handledAt: "now",
  },
];

/**
 * Clinic settings managed by the seed.
 *
 * `clinic.phone`, `clinic.email`, `clinic.address`, and `clinic.opening_hours`
 * are seeded by migration 006 because the contact page depends on them; the
 * seed re-asserts those values from `demoClinicDetails` so the frontend and
 * the database stay in sync.
 *
 * The remaining keys are demonstration-only settings that have no migration
 * default. The seed inserts them only when they are missing, so anything an
 * administrator has changed is left untouched.
 */
export const clinicSettingDefaults = [
  { key: "clinic.phone", value: demoClinicDetails.phone },
  { key: "clinic.email", value: demoClinicDetails.email },
  { key: "clinic.address", value: demoClinicDetails.address },
  { key: "clinic.opening_hours", value: demoClinicDetails.openingHours },
  { key: "clinic.name", value: "DentalCare Pro (demonstration clinic)" },
  {
    key: "clinic.tagline",
    value: "Fictional demonstration clinic data — not a real practice",
  },
  { key: "clinic.emergency_phone", value: "+1 555 555-0199" },
  { key: "clinic.timezone", value: "UTC" },
  {
    key: "clinic.patient_notice",
    value:
      "This is a demonstration clinic. All records are fictional sample data.",
  },
];
