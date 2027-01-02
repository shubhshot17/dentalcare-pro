// Verification script for the demonstration seed (read-only unless --snapshot is passed).
import fs from "node:fs";
import { openDatabase, closeDatabase } from "./src/database/index.js";
import { summarizeDemoData, listDemoReferences } from "./src/seeds/seed.js";

const mode = process.argv[2] ?? "report";
const database = openDatabase();

try {
  if (mode === "snapshot") {
    const data = {
      appointments: database
        .prepare("SELECT * FROM appointments ORDER BY id")
        .all(),
      contact_enquiries: database
        .prepare("SELECT * FROM contact_enquiries ORDER BY id")
        .all(),
      clinic_settings: database
        .prepare("SELECT * FROM clinic_settings ORDER BY key")
        .all(),
      admins: database
        .prepare("SELECT id, name, email FROM admins ORDER BY id")
        .all(),
    };
    fs.writeFileSync(process.argv[3], JSON.stringify(data, null, 2));
    console.log("snapshot written:", process.argv[3]);
    console.log(
      "appointments:",
      data.appointments.length,
      "enquiries:",
      data.contact_enquiries.length,
    );
  } else {
    console.log("== summary ==");
    console.log(summarizeDemoData(database));
    console.log("== references ==");
    console.log(listDemoReferences(database));
    console.log("== sample appointments ==");
    for (const row of database
      .prepare(
        "SELECT id, reference, patient_name, patient_email, patient_phone, service_slug, doctor_slug, preferred_date, preferred_time, status, is_demo, service_id, doctor_id, notes FROM appointments WHERE is_demo = 1 ORDER BY id",
      )
      .all()) {
      console.log(JSON.stringify(row));
    }
    console.log("== sample enquiries ==");
    for (const row of database
      .prepare(
        "SELECT id, reference, name, email, phone, status, is_demo, substr(message, 1, 60) AS message FROM contact_enquiries WHERE is_demo = 1 ORDER BY id",
      )
      .all()) {
      console.log(JSON.stringify(row));
    }
    console.log("== doctors ==");
    for (const row of database
      .prepare(
        "SELECT id, slug, name, display_order, is_demo FROM doctors ORDER BY display_order",
      )
      .all())
      console.log(JSON.stringify(row));
    console.log("== services ==");
    for (const row of database
      .prepare(
        "SELECT id, slug, title, icon, display_order, is_demo FROM services ORDER BY display_order",
      )
      .all())
      console.log(JSON.stringify(row));
    console.log("== related services ==");
    console.log(
      "count:",
      database
        .prepare("SELECT COUNT(*) AS c FROM service_related_services")
        .get().c,
    );
    console.log("== clinic settings ==");
    for (const row of database
      .prepare(
        "SELECT s.key, s.value, CASE WHEN d.key IS NULL THEN 0 ELSE 1 END AS managed FROM clinic_settings s LEFT JOIN clinic_settings_demo d ON d.key = s.key ORDER BY s.key",
      )
      .all())
      console.log(JSON.stringify(row));
    console.log("== seed runs ==");
    for (const row of database
      .prepare(
        "SELECT id, name, status, started_at, finished_at, summary, error FROM seed_runs ORDER BY id",
      )
      .all())
      console.log(JSON.stringify(row));
    console.log(
      "== integrity ==",
      database.pragma("integrity_check", { simple: true }),
      "fk violations:",
      database.pragma("foreign_key_check").length,
    );
  }
} finally {
  closeDatabase(database);
}
