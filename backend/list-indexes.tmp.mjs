import { openDatabase, closeDatabase } from "./src/database/index.js";
const database = openDatabase();
for (const row of database
  .prepare(
    "SELECT tbl_name, name FROM sqlite_master WHERE type = 'index' AND name NOT LIKE 'sqlite_%' ORDER BY tbl_name, name",
  )
  .all()) {
  console.log(row.tbl_name.padEnd(26), row.name);
}
console.log(
  "tables:",
  database
    .prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
    )
    .all()
    .map((r) => r.name)
    .join(", "),
);
console.log("integrity:", database.pragma("integrity_check", { simple: true }));
closeDatabase(database);
