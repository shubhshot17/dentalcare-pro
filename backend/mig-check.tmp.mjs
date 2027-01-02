import { initializeDatabase, closeDatabase } from "./src/database/index.js";

const { database, migrations } = initializeDatabase({
  databasePath: ":memory:",
});
console.log("applied:", migrations.applied.join(", "));
console.log(
  "indexes:",
  database
    .prepare(
      "SELECT name FROM sqlite_master WHERE type = 'index' AND (name LIKE '%demo%') ORDER BY name",
    )
    .all()
    .map((row) => row.name)
    .join(", "),
);
console.log(
  "columns:",
  ["doctors", "services", "appointments", "contact_enquiries"]
    .map(
      (table) =>
        `${table}: ${database
          .prepare(`PRAGMA table_info(${table})`)
          .all()
          .map((column) => column.name)
          .filter((name) => ["is_demo", "reference"].includes(name))
          .join("+")}`,
    )
    .join(" | "),
);
closeDatabase(database);
