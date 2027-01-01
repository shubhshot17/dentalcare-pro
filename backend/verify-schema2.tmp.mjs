import { openDatabase } from "./src/database/index.js";
const db = openDatabase();
const t = (label, fn) => {
  try {
    fn();
    console.log(label + ": NO THROW");
  } catch (e) {
    console.log(label + " threw: " + e.message);
  }
};

const adm = db
  .prepare(`INSERT INTO admins (name, email, password_hash) VALUES (?,?,?)`)
  .run(
    "Admin",
    "admin@example.com",
    "$2b$12$abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
  );

// activity log: invalid entity_type with a valid action (previous test tripped the action check first)
t("bad entity_type", () =>
  db
    .prepare(
      `INSERT INTO admin_activity_logs (admin_id, action, entity_type) VALUES (?,'login','bogus')`,
    )
    .run(adm.lastInsertRowid),
);
t("bad role", () =>
  db
    .prepare(
      `INSERT INTO admins (name, email, password_hash, role) VALUES ('X','x@y.com','$2b$12$abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ','root')`,
    )
    .run(),
);
t("empty slug doctor", () =>
  db.prepare(`INSERT INTO doctors (slug, name) VALUES ('', 'Dr X')`).run(),
);
t("invalid json clinical_interests", () =>
  db
    .prepare(
      `INSERT INTO doctors (slug, name, clinical_interests) VALUES ('d1','Dr X','not json')`,
    )
    .run(),
);

// contact enquiry status values
const ce = db
  .prepare(
    `INSERT INTO contact_enquiries (name, email, phone, message) VALUES ('Jane','jane@example.com','5551234567','Hello, a question here.')`,
  )
  .run();
t("bad enquiry status", () =>
  db
    .prepare(`UPDATE contact_enquiries SET status='closed' WHERE id=?`)
    .run(ce.lastInsertRowid),
);

// clinic setting FK
t("bad clinic setting updated_by", () =>
  db
    .prepare(
      `UPDATE clinic_settings SET updated_by_admin_id=999 WHERE key='clinic.email'`,
    )
    .run(),
);

// service_related_services self reference + cascade
const s1 = db
  .prepare(
    `INSERT INTO services (slug, title) VALUES ('general-dentistry','General Dentistry')`,
  )
  .run().lastInsertRowid;
const s2 = db
  .prepare(`INSERT INTO services (slug, title) VALUES ('gum-care','Gum Care')`)
  .run().lastInsertRowid;
t("self relation", () =>
  db.prepare(`INSERT INTO service_related_services VALUES (?,?)`).run(s1, s1),
);
db.prepare(`INSERT INTO service_related_services VALUES (?,?)`).run(s1, s2);
console.log(
  "relation inserted; rows =",
  db.prepare(`SELECT count(*) c FROM service_related_services`).get().c,
);
db.prepare(`DELETE FROM services WHERE id=?`).run(s2);
console.log(
  "after deleting related service, rows =",
  db.prepare(`SELECT count(*) c FROM service_related_services`).get().c,
);

// re-running migrations is a no-op
const { runMigrations } = await import("./src/database/index.js");
console.log("re-run migrations:", JSON.stringify(runMigrations(db).applied));

// planned query uses the partial index
console.log(
  "plan open-slot lookup:",
  db
    .prepare(
      `EXPLAIN QUERY PLAN SELECT id FROM appointments WHERE status='pending' AND patient_email=? AND preferred_date=?`,
    )
    .all("a@b.com", "2027-01-01")
    .map((r) => r.detail)
    .join(" | "),
);
console.log(
  "plan pending list:",
  db
    .prepare(
      `EXPLAIN QUERY PLAN SELECT * FROM appointments WHERE status='pending' ORDER BY preferred_date`,
    )
    .all()
    .map((r) => r.detail)
    .join(" | "),
);
console.log(
  "plan new enquiries:",
  db
    .prepare(
      `EXPLAIN QUERY PLAN SELECT * FROM contact_enquiries WHERE status='new' ORDER BY created_at`,
    )
    .all()
    .map((r) => r.detail)
    .join(" | "),
);
console.log(
  "plan enquiry by status:",
  db
    .prepare(
      `EXPLAIN QUERY PLAN SELECT * FROM contact_enquiries WHERE status=?`,
    )
    .all("read")
    .map((r) => r.detail)
    .join(" | "),
);
console.log(
  "integrity:",
  db.pragma("integrity_check", { simple: true }),
  " fk check rows:",
  db.pragma("foreign_key_check").length,
);
db.close();
