/**
 * Demonstration data seed for DentalCare Pro.
 *
 * Safe to run any number of times:
 *   - Each record type is "inserted once, then remembered". A later run never
 *     resets, renames, or re-dates a record that already exists, so edits made
 *     by an administrator are preserved.
 *   - Records created by the application (appointments and contact enquiries
 *     submitted through the public forms) and administrator accounts are never
 *     read or modified. Every seeded record is matched only by its own stable
 *     key (doctor/service slug, `DEMO-...` reference, or managed setting key).
 *   - Everything runs in one transaction; a failure leaves the database as it
 *     was, and the failed attempt is recorded in `seed_runs`.
 *
 * Demonstration data lives in `src/seeds/demo-data.js` and
 * `shared/demo-content.mjs`; this file only contains the logic.
 */
import { DatabaseError } from "../database/errors.js";
import { demoDoctors, demoServices } from "../../../shared/demo-content.mjs";
import {
  buildSampleAppointments,
  clinicSettingDefaults,
  sampleContactEnquiries,
} from "./demo-data.js";

export const DEMO_SEED_NAME = "demo-data";

/** Maps the shared service `icon` name (which is stored, not resolved, in the DB). */
function json(value) {
  return JSON.stringify(value);
}

/**
 * Normalise a legacy timestamp marker. `"now"` is resolved by SQLite so the
 * value matches `datetime('now')` format; `null` stays `NULL`.
 */
function timestampMarker(value) {
  return value === "now" ? "now" : value;
}

/**
 * @typedef {{
 *   inserted: number,
 *   existing: number,
 *   total: number,
 *   items: Array<{ key: string, action: "inserted" | "existing" }>,
 * }} EntityReport
 */

/**
 * Report builder for one entity type.
 */
function createReport() {
  return { inserted: 0, existing: 0, total: 0, items: [] };
}

function record(report, key, inserted) {
  report.items.push({ key, action: inserted ? "inserted" : "existing" });
  report.total += 1;
  if (inserted) {
    report.inserted += 1;
  } else {
    report.existing += 1;
  }
}

/**
 * Seed doctors. Matched by the stable `slug` shared with the frontend.
 * Existing rows (whether demo or administrator-created) are left untouched.
 */
function seedDoctors(database) {
  const report = createReport();
  const exists = database.prepare("SELECT id FROM doctors WHERE slug = ?");
  const insert = database.prepare(
    `INSERT INTO doctors
      (slug, name, image_url, image_alt, qualification, specialization,
       introduction, biography, clinical_interests, consultation_info,
       display_order, is_active, is_demo)
     VALUES
      (@slug, @name, @image_url, @image_alt, @qualification, @specialization,
       @introduction, @biography, @clinical_interests, @consultation_info,
       @display_order, 1, 1)`,
  );

  demoDoctors.forEach((doctor, index) => {
    if (exists.get(doctor.slug)) {
      record(report, doctor.slug, false);
      return;
    }

    insert.run({
      slug: doctor.slug,
      name: doctor.name,
      image_url: doctor.imageUrl,
      image_alt: doctor.imageAlt,
      qualification: doctor.qualification,
      specialization: doctor.specialization,
      introduction: doctor.introduction,
      biography: doctor.biography,
      clinical_interests: json(doctor.clinicalInterests),
      consultation_info: doctor.consultationInfo,
      display_order: (index + 1) * 10,
    });
    record(report, doctor.slug, true);
  });

  return report;
}

/**
 * Seed services and their related-service links. Matched by the stable `slug`
 * shared with the frontend.
 */
function seedServices(database) {
  const report = createReport();
  const exists = database.prepare("SELECT id FROM services WHERE slug = ?");
  const insert = database.prepare(
    `INSERT INTO services
      (slug, title, category, description, icon, hero_image, hero_image_alt,
       introduction, what_to_expect, when_to_consider, process, faqs,
       display_order, is_active, is_demo)
     VALUES
      (@slug, @title, @category, @description, @icon, @hero_image, @hero_image_alt,
       @introduction, @what_to_expect, @when_to_consider, @process, @faqs,
       @display_order, 1, 1)`,
  );
  const findId = database.prepare("SELECT id FROM services WHERE slug = ?");
  const linkExists = database.prepare(
    "SELECT 1 FROM service_related_services WHERE service_id = ? AND related_service_id = ?",
  );
  const insertLink = database.prepare(
    "INSERT INTO service_related_services (service_id, related_service_id) VALUES (?, ?)",
  );
  const insertedIds = new Map();

  demoServices.forEach((service, index) => {
    const existing = exists.get(service.slug);

    if (existing) {
      record(report, service.slug, false);
      return;
    }

    const result = insert.run({
      slug: service.slug,
      title: service.title,
      category: service.category,
      description: service.description,
      icon: service.icon,
      hero_image: service.heroImage,
      hero_image_alt: service.heroImageAlt,
      introduction: service.introduction,
      what_to_expect: service.whatToExpect,
      when_to_consider: service.whenToConsider,
      process: json(service.process),
      faqs: json(service.faqs),
      display_order: (index + 1) * 10,
    });
    insertedIds.set(service.slug, Number(result.lastInsertRowid));
    record(report, service.slug, true);
  });

  // Links are only added between services that exist in the database, and only
  // for services this run inserted. Links on pre-existing (administrator-owned)
  // services are left exactly as they are.
  for (const service of demoServices) {
    const serviceId = insertedIds.get(service.slug);
    if (!serviceId) {
      continue;
    }

    for (const relatedSlug of service.relatedSlugs) {
      if (relatedSlug === service.slug) {
        continue;
      }

      const related = findId.get(relatedSlug);
      if (!related || linkExists.get(serviceId, related.id)) {
        continue;
      }

      insertLink.run(serviceId, related.id);
    }
  }

  return report;
}

/**
 * Seed clinic settings. Only keys the seed manages are touched:
 *   - missing keys are inserted with the demonstration default;
 *   - existing keys are never overwritten (an administrator may have edited
 *     them, including the `clinic.*` rows created by migration 006).
 */
function seedClinicSettings(database) {
  const report = createReport();
  const exists = database.prepare(
    "SELECT 1 FROM clinic_settings WHERE key = ?",
  );
  const insertSetting = database.prepare(
    "INSERT INTO clinic_settings (key, value) VALUES (?, ?)",
  );
  const markManaged = database.prepare(
    "INSERT OR IGNORE INTO clinic_settings_demo (key) VALUES (?)",
  );

  for (const setting of clinicSettingDefaults) {
    if (exists.get(setting.key)) {
      // The key is already present (migration seed or an administrator's
      // value): keep its value and only record that the seed manages it.
      markManaged.run(setting.key);
      record(report, setting.key, false);
      continue;
    }

    insertSetting.run(setting.key, json(setting.value));
    markManaged.run(setting.key);
    record(report, setting.key, true);
  }

  return report;
}

/**
 * Resolve the id of a service/doctor by slug for FK columns.
 */
function idBySlug(database, table, slug) {
  const row = database
    .prepare(`SELECT id FROM ${table} WHERE slug = ?`)
    .get(slug);
  return row?.id ?? null;
}

/**
 * Seed sample appointment requests. Matched by the reserved `DEMO-...`
 * `reference`; an existing sample appointment (in any status) is left as is.
 *
 * SAMPLE_APPOINTMENT_REFERENCES and the rows in `buildSampleAppointments()` are
 * aligned by position. If a database already contains a sample row under a
 * different reference (e.g. from an older seed version), that row is not
 * touched; the new reference is simply inserted once.
 */
function seedSampleAppointments(database, today = new Date()) {
  const report = createReport();
  const exists = database.prepare(
    "SELECT 1 FROM appointments WHERE reference = ?",
  );
  const insert = database.prepare(
    `INSERT INTO appointments
      (reference, patient_name, patient_email, patient_phone, service_id, doctor_id,
       service_slug, doctor_slug, preferred_date, preferred_time, status, notes,
       admin_notes, confirmed_at, completed_at, cancelled_at, is_demo)
     VALUES
      (@reference, @patient_name, @patient_email, @patient_phone, @service_id, @doctor_id,
       @service_slug, @doctor_slug, @preferred_date, @preferred_time, @status, @notes,
       @admin_notes,
       CASE WHEN @confirmed_at = 'now' THEN datetime('now') ELSE @confirmed_at END,
       CASE WHEN @completed_at = 'now' THEN datetime('now') ELSE @completed_at END,
       CASE WHEN @cancelled_at = 'now' THEN datetime('now') ELSE @cancelled_at END,
       1)`,
  );

  for (const sample of buildSampleAppointments(today)) {
    if (exists.get(sample.reference)) {
      record(report, sample.reference, false);
      continue;
    }

    insert.run({
      reference: sample.reference,
      patient_name: sample.patientName,
      patient_email: sample.patientEmail,
      patient_phone: sample.patientPhone,
      service_id: idBySlug(database, "services", sample.serviceSlug),
      doctor_id: idBySlug(database, "doctors", sample.doctorSlug),
      service_slug: sample.serviceSlug,
      doctor_slug: sample.doctorSlug,
      preferred_date: sample.preferredDate,
      preferred_time: sample.preferredTime,
      status: sample.status,
      notes: sample.notes,
      admin_notes: sample.adminNotes,
      confirmed_at: timestampMarker(sample.confirmedAt) ?? null,
      completed_at: timestampMarker(sample.completedAt) ?? null,
      cancelled_at: timestampMarker(sample.cancelledAt) ?? null,
    });
    record(report, sample.reference, true);
  }

  return report;
}

/**
 * Seed sample contact enquiries. Matched by the `DEMO-...` `reference`.
 */
function seedContactEnquiries(database) {
  const report = createReport();
  const exists = database.prepare(
    "SELECT 1 FROM contact_enquiries WHERE reference = ?",
  );
  const insert = database.prepare(
    `INSERT INTO contact_enquiries
      (reference, name, email, phone, message, status, handled_at, is_demo)
     VALUES
      (@reference, @name, @email, @phone, @message, @status,
       CASE WHEN @handled_at = 'now' THEN datetime('now') ELSE @handled_at END,
       1)`,
  );

  for (const sample of sampleContactEnquiries) {
    if (exists.get(sample.reference)) {
      record(report, sample.reference, false);
      continue;
    }

    insert.run({
      reference: sample.reference,
      name: sample.name,
      email: sample.email,
      phone: sample.phone,
      message: sample.message,
      status: sample.status,
      handled_at: timestampMarker(sample.handledAt) ?? null,
    });
    record(report, sample.reference, true);
  }

  return report;
}

/**
 * Seed demonstration data into an already-migrated database.
 *
 * @param {import('better-sqlite3').Database} database
 * @param {{ today?: Date }} [options]
 * @returns {{
 *   name: string,
 *   inserted: number,
 *   existing: number,
 *   total: number,
 *   entities: {
 *     doctors: EntityReport,
 *     services: EntityReport,
 *     clinicSettings: EntityReport,
 *     sampleAppointments: EntityReport,
 *     sampleContactEnquiries: EntityReport,
 *   },
 * }}
 */
export function seedDemoData(database, options = {}) {
  if (database.inTransaction) {
    throw new DatabaseError(
      "The demonstration seed cannot run inside an open transaction.",
      { code: "SEED_TRANSACTION_ERROR" },
    );
  }

  const today = options.today ?? new Date();
  const seedRun = database
    .prepare("INSERT INTO seed_runs (name, status) VALUES (?, 'running')")
    .run(DEMO_SEED_NAME);
  const seedRunId = Number(seedRun.lastInsertRowid);

  const apply = database.transaction(() => {
    const entities = {
      doctors: seedDoctors(database),
      services: seedServices(database),
      clinicSettings: seedClinicSettings(database),
      sampleAppointments: seedSampleAppointments(database, today),
      sampleContactEnquiries: seedContactEnquiries(database),
    };

    const reports = Object.values(entities);
    const summary = {
      inserted: reports.reduce((sum, report) => sum + report.inserted, 0),
      existing: reports.reduce((sum, report) => sum + report.existing, 0),
      total: reports.reduce((sum, report) => sum + report.total, 0),
      entities,
    };

    database
      .prepare(
        "UPDATE seed_runs SET status = 'completed', finished_at = datetime('now'), summary = ? WHERE id = ?",
      )
      .run(
        json({
          inserted: summary.inserted,
          existing: summary.existing,
          total: summary.total,
        }),
        seedRunId,
      );

    return summary;
  });

  try {
    return { name: DEMO_SEED_NAME, ...apply() };
  } catch (error) {
    database
      .prepare(
        "UPDATE seed_runs SET status = 'failed', finished_at = datetime('now'), error = ? WHERE id = ?",
      )
      .run(String(error?.message ?? error), seedRunId);
    throw error;
  }
}

/**
 * Read-only summary of the demonstration records currently stored, used by the
 * seed CLI's verification step and by tests.
 */
export function summarizeDemoData(database) {
  const count = (sql) => database.prepare(sql).get().count;

  return {
    doctors: count("SELECT COUNT(*) AS count FROM doctors WHERE is_demo = 1"),
    services: count("SELECT COUNT(*) AS count FROM services WHERE is_demo = 1"),
    relatedServices: count(
      "SELECT COUNT(*) AS count FROM service_related_services",
    ),
    clinicSettingsManaged: count(
      "SELECT COUNT(*) AS count FROM clinic_settings_demo",
    ),
    clinicSettingsPresent: count(
      `SELECT COUNT(*) AS count FROM clinic_settings
       WHERE key IN (SELECT key FROM clinic_settings_demo)`,
    ),
    sampleAppointments: count(
      "SELECT COUNT(*) AS count FROM appointments WHERE is_demo = 1",
    ),
    sampleContactEnquiries: count(
      "SELECT COUNT(*) AS count FROM contact_enquiries WHERE is_demo = 1",
    ),
  };
}

/**
 * References of the sample records, for verification output.
 */
export function listDemoReferences(database) {
  return {
    appointments: database
      .prepare(
        "SELECT reference, status FROM appointments WHERE is_demo = 1 ORDER BY reference",
      )
      .all(),
    contactEnquiries: database
      .prepare(
        "SELECT reference, status FROM contact_enquiries WHERE is_demo = 1 ORDER BY reference",
      )
      .all(),
    doctorSlugs: database
      .prepare(
        "SELECT slug FROM doctors WHERE is_demo = 1 ORDER BY display_order",
      )
      .all()
      .map((row) => row.slug),
    serviceSlugs: database
      .prepare(
        "SELECT slug FROM services WHERE is_demo = 1 ORDER BY display_order",
      )
      .all()
      .map((row) => row.slug),
  };
}

export default seedDemoData;
