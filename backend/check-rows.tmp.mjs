import { openDatabase, closeDatabase } from "./src/database/index.js";
const db = openDatabase();
console.log(
  "appointments:",
  JSON.stringify(
    db
      .prepare(
        "SELECT id, patient_name, patient_email, service_slug, doctor_slug, preferred_date, preferred_time, status, service_id, doctor_id FROM appointments ORDER BY id",
      )
      .all(),
  ),
);
console.log(
  "contact_enquiries:",
  JSON.stringify(
    db
      .prepare(
        "SELECT id, name, email, phone, status FROM contact_enquiries ORDER BY id",
      )
      .all(),
  ),
);
closeDatabase(db);
