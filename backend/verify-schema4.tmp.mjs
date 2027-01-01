import { openDatabase } from "./src/database/index.js";
const db = openDatabase();
const plan = (label, sql, ...args) =>
  console.log(
    label +
      ": " +
      db
        .prepare("EXPLAIN QUERY PLAN " + sql)
        .all(...args)
        .map((r) => r.detail)
        .join(" | "),
  );
plan(
  "appointments by status (list)",
  `SELECT * FROM appointments WHERE status=? ORDER BY created_at DESC`,
  "pending",
);
plan(
  "appointments by service",
  `SELECT * FROM appointments WHERE service_id=?`,
  1,
);
plan(
  "appointments by email",
  `SELECT * FROM appointments WHERE patient_email=? ORDER BY created_at DESC`,
  "a@b.com",
);
plan(
  "appointments by status+preferred_date (no time order)",
  `SELECT * FROM appointments WHERE status=? AND preferred_date=?`,
  "pending",
  "2027-01-01",
);
plan(
  "unhandled enquiries exact",
  `SELECT * FROM contact_enquiries WHERE status='new'`,
);
plan(
  "settings by updated_by",
  `SELECT * FROM clinic_settings WHERE updated_by_admin_id=?`,
  1,
);
console.log("--- diagnostics ---");
for (const p of [
  "optimize",
  "analysis_limit",
  "application_id",
  "user_version",
  "page_size",
  "auto_vacuum",
  "wal_autocheckpoint",
  "cache_size",
])
  console.log(p, db.pragma(p, { simple: true }));
db.close();
