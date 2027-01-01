import { openDatabase } from "./src/database/index.js";

const db = openDatabase();
const tables = db
  .prepare(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
  )
  .all()
  .map((r) => r.name);
console.log("TABLES:", tables.join(", "));

for (const t of tables) {
  const cols = db
    .prepare(`PRAGMA table_info(${t})`)
    .all()
    .map(
      (c) =>
        `${c.name}:${c.type}${c.notnull ? " NOT NULL" : ""}${c.pk ? " PK" : ""}`,
    );
  const idx = db
    .prepare(`PRAGMA index_list(${t})`)
    .all()
    .map(
      (i) =>
        `${i.name}${i.unique ? " UNIQUE" : ""}${i.partial ? " PARTIAL" : ""}`,
    );
  const fks = db
    .prepare(`PRAGMA foreign_key_list(${t})`)
    .all()
    .map((f) => `${f.from}->${f.table}.${f.to}(${f.on_delete})`);
  console.log(`\n== ${t} ==`);
  console.log(" cols:", cols.join(" | "));
  console.log(" indexes:", idx.join(", ") || "(none)");
  console.log(" fks:", fks.join(", ") || "(none)");
}

console.log(
  "\nSETTINGS:",
  JSON.stringify(
    db.prepare("SELECT key, value FROM clinic_settings ORDER BY key").all(),
  ),
);

// constraint tests
const check = (label, fn, expectOk) => {
  try {
    fn();
    console.log(`${label}: ${expectOk ? "UNEXPECTED OK" : "UNEXPECTED OK"}`);
  } catch (e) {
    console.log(`${label}: threw -> ${e.message}`);
  }
};

// valid inserts
console.log("\n--- constraint checks ---");
const adm = db
  .prepare(`INSERT INTO admins (name, email, password_hash) VALUES (?,?,?)`)
  .run(
    "Admin",
    "Admin@Example.com",
    "$2b$12$abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
  );
console.log("admin insert ok, id=", adm.lastInsertRowid);
try {
  db.prepare(
    `INSERT INTO admins (name, email, password_hash) VALUES (?,?,?)`,
  ).run(
    "Admin2",
    "admin@example.com",
    "$2b$12$abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
  );
  console.log("dup email: OK? (should throw)");
} catch (e) {
  console.log("dup email threw:", e.message);
}
try {
  db.prepare(
    `INSERT INTO admins (name, email, password_hash) VALUES (?,?,?)`,
  ).run("Bad", "x@y.com", "short");
  console.log("short hash: no throw");
} catch (e) {
  console.log("short hash threw:", e.message);
}

const doc = db
  .prepare(`INSERT INTO doctors (slug, name) VALUES (?,?)`)
  .run("maya-chen", "Dr. Maya Chen");
const svc = db
  .prepare(`INSERT INTO services (slug, title) VALUES (?,?)`)
  .run("general-dentistry", "General Dentistry");
console.log(
  "doctor id",
  doc.lastInsertRowid,
  "service id",
  svc.lastInsertRowid,
);

const appt = db.prepare(
  `INSERT INTO appointments (patient_name, patient_email, patient_phone, service_id, doctor_id, service_slug, doctor_slug, preferred_date, preferred_time) VALUES (?,?,?,?,?,?,?,?,?)`,
);
const runA = () =>
  appt.run(
    "Alex Morgan",
    "alex@example.com",
    "+1 (555) 010-0140",
    svc.lastInsertRowid,
    doc.lastInsertRowid,
    "general-dentistry",
    "maya-chen",
    "2027-02-01",
    "09:00",
  );
console.log("appt insert ok, id=", runA().lastInsertRowid);
try {
  runA();
  console.log("dup open slot: NO THROW (bad)");
} catch (e) {
  console.log("dup open slot threw:", e.message);
}
db.prepare(`UPDATE appointments SET status='cancelled' WHERE id=1`).run();
console.log("rebook after cancel id=", runA().lastInsertRowid);
try {
  appt.run(
    "Alex Morgan",
    "alex@example.com",
    "+1 (555) 010-0140",
    svc.lastInsertRowid,
    doc.lastInsertRowid,
    "general-dentistry",
    "maya-chen",
    "2027-02-01",
    "09:00" /* bad status below */,
  );
} catch (e) {
  console.log(e.message);
}
try {
  db.prepare(`UPDATE appointments SET status='bogus' WHERE id=1`).run();
  console.log("bad status: NO THROW");
} catch (e) {
  console.log("bad status threw:", e.message);
}
try {
  db.prepare(
    `INSERT INTO appointments (patient_name, patient_email, patient_phone, service_slug, doctor_slug, preferred_date, preferred_time) VALUES ('A B','a@b.com','1234567','general-dentistry','maya-chen','2027-2-1','09:00')`,
  ).run();
  console.log("bad date: NO THROW");
} catch (e) {
  console.log("bad date threw:", e.message);
}
try {
  db.prepare(
    `INSERT INTO appointments (patient_name, patient_email, patient_phone, service_slug, doctor_slug, preferred_date, preferred_time) VALUES ('A B','a@b.com','1234567','general-dentistry','maya-chen','2027-02-02','9:00')`,
  ).run();
  console.log("bad time: NO THROW");
} catch (e) {
  console.log("bad time threw:", e.message);
}
try {
  db.prepare(`INSERT INTO appointments (patient_id ) VALUES (1)`).run();
} catch (e) {}
try {
  db.prepare(
    `INSERT INTO appointments (patient_name, patient_email, patient_phone, service_id, service_slug, doctor_slug, preferred_date, preferred_time) VALUES ('A B','a@b.com','1234567',99999,'general-dentistry','maya-chen','2027-02-03','09:00')`,
  ).run();
  console.log("bad FK: NO THROW");
} catch (e) {
  console.log("bad FK threw:", e.message);
}

const ce = db
  .prepare(
    `INSERT INTO contact_enquiries (name, email, phone, message) VALUES (?,?,?,?)`,
  )
  .run(
    "Jane Doe",
    "jane@example.com",
    "555-123-4567",
    "Hello there, I have a question.",
  );
console.log("contact enquiry id=", ce.lastInsertRowid);
try {
  db.prepare(
    `INSERT INTO contact_enquiries (name, email, phone, message) VALUES (?,?,?,?)`,
  ).run("Jane", "jane@example.com", "555-123-4567", "short");
  console.log("short message: NO THROW");
} catch (e) {
  console.log("short message threw:", e.message);
}

db.prepare(
  `INSERT INTO admin_activity_logs (admin_id, action, entity_type, entity_id, summary) VALUES (?,?,?,?,?)`,
).run(
  adm.lastInsertRowid,
  "appointment.status_changed",
  "appointment",
  "1",
  "Confirmed",
);
console.log("activity log inserted");
try {
  db.prepare(
    `INSERT INTO admin_activity_logs (admin_id, action, entity_type) VALUES (1,'x','bogus')`,
  ).run();
  console.log("bad entity: NO THROW");
} catch (e) {
  console.log("bad entity threw:", e.message);
}
try {
  db.prepare(
    `INSERT INTO clinic_settings (key, value) VALUES ('x','not json')`,
  ).run();
  console.log("bad json: NO THROW");
} catch (e) {
  console.log("bad json threw:", e.message);
}

// ON DELETE SET NULL behaviour
db.prepare("DELETE FROM doctors WHERE id = ?").run(doc.lastInsertRowid);
console.log(
  "doctor row after delete; appt doctor_id =",
  db.prepare("SELECT doctor_id FROM appointments WHERE id=1").get(),
);
db.prepare("DELETE FROM admins WHERE id = ?").run(adm.lastInsertRowid);
console.log(
  "admin deleted; log admin_id =",
  db.prepare("SELECT admin_id FROM admin_activity_logs WHERE id=1").get(),
  "enquiry handled_by =",
  db.prepare("SELECT handled_by_admin_id FROM contact_enquiries").get(),
);

db.close();
