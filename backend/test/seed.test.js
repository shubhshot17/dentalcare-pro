import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  closeDatabase,
  initializeDatabase,
  MEMORY_DATABASE,
} from "../src/database/index.js";
import {
  seedDemoData,
  summarizeDemoData,
  listDemoReferences,
} from "../src/seeds/seed.js";
import {
  SAMPLE_APPOINTMENT_REFERENCES,
  SAMPLE_CONTACT_REFERENCES,
  sampleContactEnquiries,
} from "../src/seeds/demo-data.js";
import {
  DEMO_DATA_REFERENCE_PREFIX,
  DEMO_RECORD_LABEL,
  demoClinicDetails,
  demoDoctors,
  demoServices,
} from "../../shared/demo-content.mjs";

/** Fixed "today" so relative sample dates are deterministic in tests. */
const TODAY = new Date(2027, 0, 2);

function freshDatabase() {
  const { database } = initializeDatabase({ databasePath: MEMORY_DATABASE });
  return database;
}

function count(database, sql) {
  return database.prepare(sql).get().count;
}

describe("demonstration seed", () => {
  test("seeds six doctors and ten services from the shared demonstration content", () => {
    const database = freshDatabase();

    try {
      seedDemoData(database, { today: TODAY });

      assert.equal(demoDoctors.length, 6);
      assert.equal(demoServices.length, 10);
      assert.equal(count(database, "SELECT COUNT(*) AS count FROM doctors"), 6);
      assert.equal(
        count(database, "SELECT COUNT(*) AS count FROM services"),
        10,
      );

      const doctors = database
        .prepare(
          "SELECT slug, name, is_demo FROM doctors ORDER BY display_order",
        )
        .all();
      assert.deepEqual(
        doctors.map((row) => row.slug),
        demoDoctors.map((doctor) => doctor.slug),
      );
      assert.ok(doctors.every((row) => row.is_demo === 1));

      const services = database
        .prepare(
          "SELECT slug, icon, is_demo FROM services ORDER BY display_order",
        )
        .all();
      assert.deepEqual(
        services.map((row) => row.slug),
        demoServices.map((service) => service.slug),
      );
      assert.ok(services.every((row) => row.is_demo === 1));

      // Icon names are stored as strings and JSON columns round-trip.
      const general = database
        .prepare(
          "SELECT icon, process, faqs FROM services WHERE slug = 'general-dentistry'",
        )
        .get();
      assert.equal(general.icon, "ShieldCheck");
      assert.equal(JSON.parse(general.process).length, 3);
      assert.equal(JSON.parse(general.faqs).length, 2);
    } finally {
      closeDatabase(database);
    }
  });

  test("links related services without self references or duplicates", () => {
    const database = freshDatabase();

    try {
      seedDemoData(database, { today: TODAY });

      const expectedLinks = demoServices.reduce(
        (sum, service) => sum + service.relatedSlugs.length,
        0,
      );
      assert.equal(
        count(
          database,
          "SELECT COUNT(*) AS count FROM service_related_services",
        ),
        expectedLinks,
      );
      assert.equal(
        count(
          database,
          "SELECT COUNT(*) AS count FROM service_related_services WHERE service_id = related_service_id",
        ),
        0,
      );

      // Every related slug in the shared content exists as a seeded service.
      const missing = database
        .prepare(
          `SELECT COUNT(*) AS count FROM service_related_services r
           LEFT JOIN services a ON a.id = r.service_id
           LEFT JOIN services b ON b.id = r.related_service_id
           WHERE a.id IS NULL OR b.id IS NULL`,
        )
        .get().count;
      assert.equal(missing, 0);
    } finally {
      closeDatabase(database);
    }
  });

  test("seeds clinic settings with demonstration defaults and never overwrites existing values", () => {
    const database = freshDatabase();

    try {
      // Simulate an administrator editing a migration-seeded setting.
      database
        .prepare(
          "UPDATE clinic_settings SET value = ? WHERE key = 'clinic.phone'",
        )
        .run(JSON.stringify("+1 555 555-0163"));

      seedDemoData(database, { today: TODAY });

      const phone = JSON.parse(
        database
          .prepare(
            "SELECT value FROM clinic_settings WHERE key = 'clinic.phone'",
          )
          .get().value,
      );
      assert.equal(
        phone,
        "+1 555 555-0163",
        "administrator edit must be preserved",
      );

      for (const [key, value] of [
        ["clinic.email", demoClinicDetails.email],
        ["clinic.address", demoClinicDetails.address],
        ["clinic.opening_hours", demoClinicDetails.openingHours],
        ["clinic.name", "DentalCare Pro (demonstration clinic)"],
      ]) {
        const row = database
          .prepare("SELECT value FROM clinic_settings WHERE key = ?")
          .get(key);
        assert.deepEqual(
          JSON.parse(row.value),
          value,
          `unexpected value for ${key}`,
        );
      }

      // Every setting the seed manages is registered in clinic_settings_demo.
      const managed = count(
        database,
        "SELECT COUNT(*) AS count FROM clinic_settings_demo",
      );
      assert.equal(managed, 9);
      for (const row of database
        .prepare("SELECT value FROM clinic_settings")
        .all()) {
        assert.doesNotThrow(() => JSON.parse(row.value));
      }
    } finally {
      closeDatabase(database);
    }
  });

  test("seeds a small set of labelled sample appointments covering the admin lifecycle", () => {
    const database = freshDatabase();

    try {
      seedDemoData(database, { today: TODAY });

      const rows = database
        .prepare(
          `SELECT reference, patient_name, patient_email, patient_phone, service_slug, doctor_slug,
                  preferred_date, status, notes, is_demo, service_id, doctor_id
           FROM appointments ORDER BY reference`,
        )
        .all();

      assert.equal(rows.length, 5);
      assert.deepEqual(
        rows.map((row) => row.reference),
        Object.values(SAMPLE_APPOINTMENT_REFERENCES),
      );
      assert.deepEqual([...new Set(rows.map((row) => row.status))].sort(), [
        "cancelled",
        "completed",
        "confirmed",
        "pending",
      ]);

      for (const row of rows) {
        assert.equal(row.is_demo, 1);
        assert.match(
          row.patient_name,
          new RegExp(`^${DEMO_RECORD_LABEL} Patient [A-E]$`),
        );
        assert.match(row.patient_email, /@example\.com$/);
        assert.match(row.notes, /DEMONSTRATION DATA/);
        // Sample appointments link back to the seeded service and doctor.
        assert.ok(
          row.service_id > 0,
          `service_id missing for ${row.reference}`,
        );
        assert.ok(row.doctor_id > 0, `doctor_id missing for ${row.reference}`);
      }

      // Dates are relative to the seed day: open requests are upcoming,
      // completed/cancelled samples are in the past.
      const dates = Object.fromEntries(rows.map((row) => [row.reference, row]));
      assert.equal(
        dates[SAMPLE_APPOINTMENT_REFERENCES.openRequest].preferred_date,
        "2027-01-05",
      );
      assert.equal(
        dates[SAMPLE_APPOINTMENT_REFERENCES.completed].preferred_date,
        "2026-12-19",
      );
      assert.equal(
        dates[SAMPLE_APPOINTMENT_REFERENCES.cancelled].preferred_date,
        "2026-12-26",
      );
    } finally {
      closeDatabase(database);
    }
  });

  test("seeds a small set of labelled demonstration contact enquiries", () => {
    const database = freshDatabase();

    try {
      seedDemoData(database, { today: TODAY });

      const rows = database
        .prepare(
          "SELECT reference, name, email, message, status, is_demo FROM contact_enquiries ORDER BY reference",
        )
        .all();

      assert.equal(rows.length, 4);
      assert.equal(sampleContactEnquiries.length, 4);
      assert.deepEqual(
        rows.map((row) => row.reference),
        Object.values(SAMPLE_CONTACT_REFERENCES),
      );
      assert.deepEqual(
        rows.map((row) => row.status),
        ["new", "read", "replied", "archived"],
      );

      for (const row of rows) {
        assert.equal(row.is_demo, 1);
        assert.match(
          row.name,
          new RegExp(`^${DEMO_RECORD_LABEL} Enquiry [A-D]$`),
        );
        assert.match(row.email, /@example\.com$/);
        assert.match(row.message, /DEMONSTRATION DATA/);
      }
    } finally {
      closeDatabase(database);
    }
  });

  test("is safe to run repeatedly and changes nothing on a second run", () => {
    const database = freshDatabase();

    try {
      const first = seedDemoData(database, { today: TODAY });
      assert.ok(first.inserted > 0);

      const snapshot = (sql) => database.prepare(sql).all();
      const tables = [
        "SELECT slug, name, is_demo, updated_at FROM doctors ORDER BY slug",
        "SELECT slug, title, is_demo, updated_at FROM services ORDER BY slug",
        "SELECT key, value, updated_at FROM clinic_settings ORDER BY key",
        "SELECT reference, status, preferred_date, updated_at FROM appointments WHERE is_demo = 1 ORDER BY reference",
        "SELECT reference, status, updated_at FROM contact_enquiries WHERE is_demo = 1 ORDER BY reference",
      ];
      const before = tables.map(snapshot);

      const second = seedDemoData(database, { today: TODAY });

      assert.equal(second.inserted, 0);
      assert.equal(second.existing, second.total);
      assert.deepEqual(tables.map(snapshot), before);

      // No duplicate rows were created.
      assert.equal(count(database, "SELECT COUNT(*) AS count FROM doctors"), 6);
      assert.equal(
        count(database, "SELECT COUNT(*) AS count FROM services"),
        10,
      );
      assert.equal(
        count(database, "SELECT COUNT(*) AS count FROM appointments"),
        5,
      );
      assert.equal(
        count(database, "SELECT COUNT(*) AS count FROM contact_enquiries"),
        4,
      );
    } finally {
      closeDatabase(database);
    }
  });

  test("never modifies or deletes records created by the application", () => {
    const database = freshDatabase();

    try {
      // Simulate records created through the public API before seeding.
      const legacyAppointment = database
        .prepare(
          `INSERT INTO appointments
            (patient_name, patient_email, patient_phone, service_slug, doctor_slug, preferred_date, preferred_time)
           VALUES ('Real Person', 'real.person@example.net', '+1 555 555-0123', 'general-dentistry', 'maya-chen', '2027-02-01', '09:00')`,
        )
        .run().lastInsertRowid;
      const legacyEnquiry = database
        .prepare(
          "INSERT INTO contact_enquiries (name, email, phone, message) VALUES (?, ?, ?, ?)",
        )
        .run(
          "Real Person",
          "real.person@example.net",
          "+1 555 555-0123",
          "A real message sent through the public contact form.",
        ).lastInsertRowid;
      const adminId = database
        .prepare(
          "INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)",
        )
        .run(
          "Clinic Admin",
          "admin@clinic.example",
          "$2b$12$abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
        ).lastInsertRowid;

      const appointmentBefore = database
        .prepare("SELECT * FROM appointments WHERE id = ?")
        .get(legacyAppointment);
      const enquiryBefore = database
        .prepare("SELECT * FROM contact_enquiries WHERE id = ?")
        .get(legacyEnquiry);

      seedDemoData(database, { today: TODAY });
      seedDemoData(database, { today: TODAY });

      assert.deepEqual(
        database
          .prepare("SELECT * FROM appointments WHERE id = ?")
          .get(legacyAppointment),
        appointmentBefore,
      );
      assert.deepEqual(
        database
          .prepare("SELECT * FROM contact_enquiries WHERE id = ?")
          .get(legacyEnquiry),
        enquiryBefore,
      );
      assert.equal(
        database
          .prepare("SELECT is_demo FROM appointments WHERE id = ?")
          .get(legacyAppointment).is_demo,
        0,
      );
      assert.equal(
        database
          .prepare("SELECT is_demo FROM contact_enquiries WHERE id = ?")
          .get(legacyEnquiry).is_demo,
        0,
      );

      // Seeded rows live alongside the application rows.
      assert.equal(
        count(database, "SELECT COUNT(*) AS count FROM appointments"),
        6,
      );
      assert.equal(
        count(database, "SELECT COUNT(*) AS count FROM contact_enquiries"),
        5,
      );
      assert.ok(adminId > 0);

      // The seed never creates administrator accounts.
      assert.equal(count(database, "SELECT COUNT(*) AS count FROM admins"), 1);
    } finally {
      closeDatabase(database);
    }
  });

  test("leaves administrator-edited sample records alone on re-run", () => {
    const database = freshDatabase();

    try {
      seedDemoData(database, { today: TODAY });

      // Admin changes the status, notes and date of a sample appointment...
      database
        .prepare(
          "UPDATE appointments SET status = 'confirmed', admin_notes = 'Followed up by staff', preferred_date = '2027-03-01' WHERE reference = ?",
        )
        .run(SAMPLE_APPOINTMENT_REFERENCES.openRequest);
      // ...and edits a demo doctor and a sample enquiry.
      database
        .prepare(
          "UPDATE doctors SET name = 'Dr. Renamed By Admin' WHERE slug = 'maya-chen'",
        )
        .run();
      database
        .prepare(
          "UPDATE contact_enquiries SET status = 'archived' WHERE reference = ?",
        )
        .run(SAMPLE_CONTACT_REFERENCES.new);

      seedDemoData(database, { today: TODAY });

      const appointment = database
        .prepare(
          "SELECT status, admin_notes, preferred_date FROM appointments WHERE reference = ?",
        )
        .get(SAMPLE_APPOINTMENT_REFERENCES.openRequest);
      assert.deepEqual(appointment, {
        status: "confirmed",
        admin_notes: "Followed up by staff",
        preferred_date: "2027-03-01",
      });
      assert.equal(
        database
          .prepare("SELECT name FROM doctors WHERE slug = 'maya-chen'")
          .get().name,
        "Dr. Renamed By Admin",
      );
      assert.equal(
        database
          .prepare("SELECT status FROM contact_enquiries WHERE reference = ?")
          .get(SAMPLE_CONTACT_REFERENCES.new).status,
        "archived",
      );
    } finally {
      closeDatabase(database);
    }
  });

  test("does not overwrite pre-existing doctors or services with demo slugs", () => {
    const database = freshDatabase();

    try {
      database
        .prepare(
          "INSERT INTO doctors (slug, name) VALUES ('maya-chen', 'Admin Owned Doctor')",
        )
        .run();
      database
        .prepare(
          "INSERT INTO services (slug, title) VALUES ('gum-care', 'Admin Owned Service')",
        )
        .run();

      const report = seedDemoData(database, { today: TODAY });

      assert.equal(report.entities.doctors.existing, 1);
      assert.equal(report.entities.services.existing, 1);
      assert.equal(
        database
          .prepare("SELECT name, is_demo FROM doctors WHERE slug = 'maya-chen'")
          .get().name,
        "Admin Owned Doctor",
      );
      assert.equal(
        database
          .prepare("SELECT is_demo FROM doctors WHERE slug = 'maya-chen'")
          .get().is_demo,
        0,
      );
      assert.equal(
        database
          .prepare("SELECT title FROM services WHERE slug = 'gum-care'")
          .get().title,
        "Admin Owned Service",
      );
    } finally {
      closeDatabase(database);
    }
  });

  test("sample records use reserved demo references, names, emails and phone numbers", () => {
    const database = freshDatabase();

    try {
      seedDemoData(database, { today: TODAY });

      const references = listDemoReferences(database);
      assert.equal(references.appointments.length, 5);
      assert.equal(references.contactEnquiries.length, 4);
      assert.deepEqual(
        references.doctorSlugs,
        demoDoctors.map((doctor) => doctor.slug),
      );
      assert.deepEqual(
        references.serviceSlugs,
        demoServices.map((service) => service.slug),
      );

      for (const row of [
        ...references.appointments,
        ...references.contactEnquiries,
      ]) {
        assert.ok(row.reference.startsWith(DEMO_DATA_REFERENCE_PREFIX));
        assert.match(row.reference, /^DEMO-[A-Z]+-\d{3}$/);
      }

      for (const row of database
        .prepare(
          "SELECT patient_email, patient_phone, patient_name, notes FROM appointments WHERE is_demo = 1",
        )
        .all()) {
        assert.match(row.patient_email, /^demo\./);
        assert.match(row.patient_email, /@example\.com$/);
        assert.match(row.patient_phone, /^\+1 555 555-01\d{2}$/);
        assert.match(row.patient_name, new RegExp(`^${DEMO_RECORD_LABEL} `));
        assert.match(row.notes, /DEMONSTRATION DATA/);
      }

      for (const row of database
        .prepare(
          "SELECT name, email, phone, message FROM contact_enquiries WHERE is_demo = 1",
        )
        .all()) {
        assert.match(row.name, new RegExp(`^${DEMO_RECORD_LABEL} `));
        assert.match(row.email, /@example\.com$/);
        assert.match(row.phone, /^\+1 555 555-02\d{2}$/);
        assert.match(row.message, /DEMONSTRATION DATA/);
      }

      // The seed never creates reviews or testimonials.
      const reviewTables = database
        .prepare(
          "SELECT name FROM sqlite_master WHERE type = 'table' AND lower(name) LIKE '%review%'",
        )
        .all();
      assert.deepEqual(reviewTables, []);
    } finally {
      closeDatabase(database);
    }
  });

  test("database passes integrity and foreign key checks after seeding", () => {
    const database = freshDatabase();

    try {
      seedDemoData(database, { today: TODAY });

      assert.equal(database.pragma("integrity_check", { simple: true }), "ok");
      assert.deepEqual(database.pragma("foreign_key_check"), []);
    } finally {
      closeDatabase(database);
    }
  });

  test("records a seed run and keeps failed runs out of the data tables", () => {
    const database = freshDatabase();

    try {
      seedDemoData(database, { today: TODAY });

      const runs = database
        .prepare(
          "SELECT status, summary FROM seed_runs WHERE name = 'demo-data' ORDER BY id",
        )
        .all();
      assert.equal(runs.length, 1);
      assert.equal(runs[0].status, "completed");
      assert.ok(JSON.parse(runs[0].summary).inserted > 0);

      // A failing seed rolls back completely and is still recorded as failed.
      const broken = freshDatabase();
      try {
        broken.exec("DROP TABLE clinic_settings_demo");
        assert.throws(
          () => seedDemoData(broken, { today: TODAY }),
          /no such table: clinic_settings_demo/,
        );
        assert.equal(count(broken, "SELECT COUNT(*) AS count FROM doctors"), 0);
        assert.equal(
          count(broken, "SELECT COUNT(*) AS count FROM appointments"),
          0,
        );
        const failed = broken
          .prepare(
            "SELECT status, error FROM seed_runs ORDER BY id DESC LIMIT 1",
          )
          .get();
        assert.equal(failed.status, "failed");
        assert.match(failed.error, /clinic_settings_demo/);
      } finally {
        closeDatabase(broken);
      }
    } finally {
      closeDatabase(database);
    }
  });

  test("refuses to run inside an open transaction", () => {
    const database = freshDatabase();

    try {
      assert.throws(
        () =>
          database.transaction(() =>
            seedDemoData(database, { today: TODAY }),
          )(),
        (error) => error.code === "SEED_TRANSACTION_ERROR",
      );
    } finally {
      closeDatabase(database);
    }
  });

  test("summarizeDemoData reports the expected demonstration records", () => {
    const database = freshDatabase();

    try {
      seedDemoData(database, { today: TODAY });

      const summary = summarizeDemoData(database);
      assert.equal(summary.doctors, 6);
      assert.equal(summary.services, 10);
      assert.equal(summary.sampleAppointments, 5);
      assert.equal(summary.sampleContactEnquiries, 4);
      assert.equal(summary.clinicSettingsManaged, 9);
      assert.equal(summary.clinicSettingsPresent, 9);
      assert.equal(
        summary.relatedServices,
        demoServices.reduce(
          (sum, service) => sum + service.relatedSlugs.length,
          0,
        ),
      );
    } finally {
      closeDatabase(database);
    }
  });
});
