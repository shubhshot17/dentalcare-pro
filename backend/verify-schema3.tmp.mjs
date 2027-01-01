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
  "exact open-slot lookup (all 3 eq)",
  `SELECT id FROM appointments WHERE patient_email=? AND service_slug=? AND doctor_slug=? AND preferred_date=? AND preferred_time=? AND status IN ('pending','confirmed')`,
  "a@b.com",
  "general-dentistry",
  "maya-chen",
  "2027-01-01",
  "09:00",
);
plan(
  "open slot by date+time",
  `SELECT id FROM appointments WHERE status IN ('pending','confirmed') AND preferred_date=? AND preferred_time=?`,
  "2027-01-01",
  "09:00",
);
plan(
  "appointments by status+date",
  `SELECT * FROM appointments WHERE status=? AND preferred_date=? ORDER BY preferred_time`,
  "pending",
  "2027-01-01",
);
plan(
  "appointments by doctor+date",
  `SELECT * FROM appointments WHERE doctor_id=? AND preferred_date=?`,
  1,
  "2027-01-01",
);
plan(
  "open requests for doctor",
  `SELECT * FROM appointments WHERE doctor_id=? AND status IN ('pending','confirmed')`,
  1,
);
plan(
  "unhandled enquiries",
  `SELECT * FROM contact_enquiries WHERE status='new' ORDER BY created_at`,
);
plan(
  "newest enquiries",
  `SELECT * FROM contact_enquiries ORDER BY created_at DESC LIMIT 20`,
);
plan(
  "all enquiries by status",
  `SELECT * FROM contact_enquiries WHERE status=? ORDER BY created_at DESC`,
  "new",
);
plan(
  "enquiries by status+created",
  `SELECT * FROM contact_enquiries WHERE status=? ORDER BY created_at DESC LIMIT 20`,
  "new",
);
plan(
  "activity log by entity",
  `SELECT * FROM admin_activity_logs WHERE entity_type=? AND entity_id=? ORDER BY created_at DESC`,
  "appointment",
  "1",
);
plan(
  "activity log recent",
  `SELECT * FROM admin_activity_logs ORDER BY created_at DESC LIMIT 50`,
);
plan("doctor by slug", `SELECT * FROM doctors WHERE slug=?`, "maya-chen");
plan(
  "doctors active ordered",
  `SELECT * FROM doctors WHERE is_active=1 ORDER BY display_order`,
);
plan(
  "admin by email",
  `SELECT id, password_hash FROM admins WHERE email=? AND is_active=1`,
  "a@b.com",
);
db.close();
