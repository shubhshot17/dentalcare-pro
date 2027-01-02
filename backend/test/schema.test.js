import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import {
  closeDatabase,
  initializeDatabase,
  discoverMigrations,
  MEMORY_DATABASE,
} from "../src/database/index.js";

const expectedTables = [
  "admin_activity_logs",
  "admins",
  "appointments",
  "clinic_settings",
  "clinic_settings_demo",
  "contact_enquiries",
  "doctors",
  "schema_migrations",
  "seed_runs",
  "service_related_services",
  "services",
];

const hash =
  "$2b$12$abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function prepareFixtures(database, suffix = "") {
  const adminId = database
    .prepare("INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)")
    .run("Admin", `admin${suffix}@example.com`, hash).lastInsertRowid;
  const doctorId = database
    .prepare("INSERT INTO doctors (slug, name) VALUES (?, ?)")
    .run(`maya-chen${suffix}`, "Dr. Maya Chen").lastInsertRowid;
  const serviceId = database
    .prepare("INSERT INTO services (slug, title) VALUES (?, ?)")
    .run(`general-dentistry${suffix}`, "General Dentistry").lastInsertRowid;

  return { adminId, doctorId, serviceId };
}

function insertAppointment(database, overrides = {}) {
  const values = {
    patient_name: "Alex Morgan",
    patient_email: "alex@example.com",
    patient_phone: "+1 (555) 010-0140",
    service_slug: "general-dentistry",
    doctor_slug: "maya-chen",
    preferred_date: "2030-01-15",
    preferred_time: "09:00",
    ...overrides,
  };

  return database
    .prepare(
      `INSERT INTO appointments
        (patient_name, patient_email, patient_phone, service_slug, doctor_slug, preferred_date, preferred_time)
       VALUES
        (@patient_name, @patient_email, @patient_phone, @service_slug, @doctor_slug, @preferred_date, @preferred_time)`,
    )
    .run(values);
}

describe("schema", () => {
  let database;

  before(() => {
    ({ database } = initializeDatabase({ databasePath: MEMORY_DATABASE }));
  });

  after(() => {
    closeDatabase(database);
  });

  test("all migrations apply and create the expected tables", () => {
    const tables = database
      .prepare(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
      )
      .all()
      .map((row) => row.name);

    assert.deepEqual(tables, expectedTables);

    const recorded = database
      .prepare("SELECT name FROM schema_migrations ORDER BY name")
      .all()
      .map((row) => row.name);
    assert.deepEqual(recorded, discoverMigrations());
  });

  test("database passes integrity and foreign key checks", () => {
    assert.equal(database.pragma("integrity_check", { simple: true }), "ok");
    assert.deepEqual(database.pragma("foreign_key_check"), []);
  });

  test("clinic settings are seeded with valid JSON values", () => {
    const rows = database
      .prepare("SELECT key, value FROM clinic_settings ORDER BY key")
      .all();

    assert.deepEqual(
      rows.map((row) => row.key),
      [
        "clinic.address",
        "clinic.email",
        "clinic.opening_hours",
        "clinic.phone",
      ],
    );

    for (const row of rows) {
      assert.doesNotThrow(() => JSON.parse(row.value));
    }

    assert.equal(
      JSON.parse(rows.find((row) => row.key === "clinic.phone").value),
      "+1 (555) 010-0140",
    );
    assert.equal(
      JSON.parse(rows.find((row) => row.key === "clinic.opening_hours").value)
        .length,
      3,
    );
  });

  test("admins store a password hash and unique case-insensitive email", () => {
    const { adminId } = prepareFixtures(database);

    assert.ok(adminId > 0);

    assert.throws(
      () =>
        database
          .prepare(
            "INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)",
          )
          .run("Other", "ADMIN@example.com", hash),
      /UNIQUE constraint failed: admins\.email/,
    );

    assert.throws(
      () =>
        database
          .prepare(
            "INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)",
          )
          .run("Other", "other@example.com", "short"),
      /CHECK constraint failed/,
    );

    assert.throws(
      () =>
        database
          .prepare(
            "INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
          )
          .run("Other", "other@example.com", hash, "root"),
      /CHECK constraint failed/,
    );
  });

  test("appointments accept only the controlled status values", () => {
    insertAppointment(database, { preferred_date: "2030-02-01" });

    for (const status of ["pending", "confirmed", "completed", "cancelled"]) {
      assert.doesNotThrow(() =>
        database
          .prepare(
            "UPDATE appointments SET status = ? WHERE preferred_date = ?",
          )
          .run(status, "2030-02-01"),
      );
    }

    assert.throws(
      () => database.prepare("UPDATE appointments SET status = 'bogus'").run(),
      /CHECK constraint failed/,
    );
  });

  test("appointments validate date and time format", () => {
    assert.throws(
      () => insertAppointment(database, { preferred_date: "2030-1-5" }),
      /CHECK constraint failed/,
    );
    assert.throws(
      () => insertAppointment(database, { preferred_time: "9:00" }),
      /CHECK constraint failed/,
    );
  });

  test("appointments enforce foreign keys", () => {
    assert.throws(
      () =>
        database
          .prepare(
            `INSERT INTO appointments
              (patient_name, patient_email, patient_phone, service_id, service_slug, doctor_slug, preferred_date, preferred_time)
             VALUES ('A B', 'a@b.com', '1234567', 99999, 'general-dentistry', 'maya-chen', '2030-03-01', '09:00')`,
          )
          .run(),
      /FOREIGN KEY constraint failed/,
    );
  });

  test("an open appointment request is unique per slot and can be rebooked after cancellation", () => {
    insertAppointment(database, { preferred_date: "2030-04-01" });

    assert.throws(
      () => insertAppointment(database, { preferred_date: "2030-04-01" }),
      /UNIQUE constraint failed: appointments\.patient_email/,
    );

    database
      .prepare(
        "UPDATE appointments SET status = 'cancelled' WHERE preferred_date = '2030-04-01'",
      )
      .run();

    assert.doesNotThrow(() =>
      insertAppointment(database, { preferred_date: "2030-04-01" }),
    );
  });

  test("contact enquiries enforce message length and controlled status", () => {
    const id = database
      .prepare(
        "INSERT INTO contact_enquiries (name, email, phone, message) VALUES (?, ?, ?, ?)",
      )
      .run(
        "Jane Doe",
        "jane@example.com",
        "5551234567",
        "Hello, I have a question.",
      ).lastInsertRowid;

    assert.throws(
      () =>
        database
          .prepare(
            "INSERT INTO contact_enquiries (name, email, phone, message) VALUES (?, ?, ?, ?)",
          )
          .run("Jane", "jane@example.com", "5551234567", "short"),
      /CHECK constraint failed/,
    );

    for (const status of ["new", "read", "replied", "archived"]) {
      assert.doesNotThrow(() =>
        database
          .prepare("UPDATE contact_enquiries SET status = ? WHERE id = ?")
          .run(status, id),
      );
    }

    assert.throws(
      () =>
        database
          .prepare(
            "UPDATE contact_enquiries SET status = 'closed' WHERE id = ?",
          )
          .run(id),
      /CHECK constraint failed/,
    );
  });

  test("related services are valid, non-self, and cascade on delete", () => {
    const first = database
      .prepare("INSERT INTO services (slug, title) VALUES (?, ?)")
      .run("orthodontics", "Orthodontics").lastInsertRowid;
    const second = database
      .prepare("INSERT INTO services (slug, title) VALUES (?, ?)")
      .run("gum-care", "Gum Care").lastInsertRowid;

    assert.throws(
      () =>
        database
          .prepare(
            "INSERT INTO service_related_services (service_id, related_service_id) VALUES (?, ?)",
          )
          .run(first, first),
      /CHECK constraint failed/,
    );

    database
      .prepare(
        "INSERT INTO service_related_services (service_id, related_service_id) VALUES (?, ?)",
      )
      .run(first, second);

    database.prepare("DELETE FROM services WHERE id = ?").run(second);

    const remaining = database
      .prepare(
        "SELECT COUNT(*) AS count FROM service_related_services WHERE related_service_id = ?",
      )
      .get(second).count;
    assert.equal(remaining, 0);
  });

  test("deleting a doctor keeps appointments and clears the doctor reference", () => {
    const { doctorId } = prepareFixtures(database, "-delete");
    const appointment = insertAppointment(database, {
      preferred_date: "2030-05-01",
      patient_email: "delete-test@example.com",
      doctor_slug: "maya-chen-delete",
    });
    database
      .prepare("UPDATE appointments SET doctor_id = ? WHERE id = ?")
      .run(doctorId, appointment.lastInsertRowid);

    database.prepare("DELETE FROM doctors WHERE id = ?").run(doctorId);

    const row = database
      .prepare("SELECT doctor_id, doctor_slug FROM appointments WHERE id = ?")
      .get(appointment.lastInsertRowid);
    assert.equal(row.doctor_id, null);
    assert.equal(row.doctor_slug, "maya-chen-delete");
  });

  test("deleting an admin preserves activity logs, enquiries, and settings", () => {
    const adminId = database
      .prepare(
        "INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)",
      )
      .run("Temp Admin", "temp-admin@example.com", hash).lastInsertRowid;

    const logId = database
      .prepare(
        "INSERT INTO admin_activity_logs (admin_id, action, entity_type, entity_id) VALUES (?, ?, ?, ?)",
      )
      .run(
        adminId,
        "appointment.status_changed",
        "appointment",
        "1",
      ).lastInsertRowid;
    const enquiryId = database
      .prepare(
        "INSERT INTO contact_enquiries (name, email, phone, message, handled_by_admin_id) VALUES (?, ?, ?, ?, ?)",
      )
      .run(
        "Jane Doe",
        "handled@example.com",
        "5551234567",
        "Please handle this enquiry.",
        adminId,
      ).lastInsertRowid;

    database.prepare("DELETE FROM admins WHERE id = ?").run(adminId);

    assert.equal(
      database
        .prepare("SELECT admin_id FROM admin_activity_logs WHERE id = ?")
        .get(logId).admin_id,
      null,
    );
    assert.equal(
      database
        .prepare(
          "SELECT handled_by_admin_id FROM contact_enquiries WHERE id = ?",
        )
        .get(enquiryId).handled_by_admin_id,
      null,
    );
  });

  test("activity log entity types are controlled and metadata must be valid JSON", () => {
    assert.throws(
      () =>
        database
          .prepare(
            "INSERT INTO admin_activity_logs (action, entity_type) VALUES ('login', 'bogus')",
          )
          .run(),
      /CHECK constraint failed/,
    );
    assert.throws(
      () =>
        database
          .prepare(
            "INSERT INTO admin_activity_logs (action, metadata) VALUES ('login', 'not json')",
          )
          .run(),
      /CHECK constraint failed/,
    );
  });

  test("doctors and services store JSON array fields", () => {
    assert.throws(
      () =>
        database
          .prepare(
            "INSERT INTO doctors (slug, name, clinical_interests) VALUES (?, ?, ?)",
          )
          .run("bad-doctor", "Dr. Bad", "not json"),
      /CHECK constraint failed/,
    );
    assert.throws(
      () =>
        database
          .prepare("INSERT INTO services (slug, title, faqs) VALUES (?, ?, ?)")
          .run("bad-service", "Bad Service", "not json"),
      /CHECK constraint failed/,
    );
  });

  test("frequently queried columns are indexed", () => {
    const hasIndex = (table, indexName) =>
      database
        .prepare(
          "SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = ? AND name = ?",
        )
        .get(table, indexName) !== undefined;

    const expectedIndexes = [
      ["admins", "idx_admins_email"],
      ["appointments", "idx_appointments_status"],
      ["appointments", "idx_appointments_preferred_date_time"],
      ["appointments", "idx_appointments_service_id"],
      ["appointments", "idx_appointments_doctor_id"],
      ["appointments", "idx_appointments_patient_email"],
      ["appointments", "idx_appointments_open_slot"],
      ["contact_enquiries", "idx_contact_enquiries_status"],
      ["contact_enquiries", "idx_contact_enquiries_created_at"],
      ["doctors", "idx_doctors_display_order"],
      ["services", "idx_services_display_order"],
      ["clinic_settings", "idx_clinic_settings_updated_at"],
      ["admin_activity_logs", "idx_admin_activity_logs_entity"],
      ["admin_activity_logs", "idx_admin_activity_logs_created_at"],
    ];

    for (const [table, indexName] of expectedIndexes) {
      assert.ok(
        hasIndex(table, indexName),
        `missing index ${indexName} on ${table}`,
      );
    }
  });
});
