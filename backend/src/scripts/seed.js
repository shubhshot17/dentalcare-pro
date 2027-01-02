/**
 * Demonstration data CLI.
 *
 *   npm run db:seed          Apply pending migrations, then seed demonstration data
 *   npm run db:seed:status   Show the demonstration records currently stored (read-only)
 *
 * The seed is idempotent and never modifies existing records: re-running it
 * reports every record as "existing" and changes nothing.
 */
import path from "node:path";
import { config } from "../config/env.js";
import {
  openDatabase,
  closeDatabase,
  initializeDatabase,
  DatabaseError,
} from "../database/index.js";
import {
  seedDemoData,
  summarizeDemoData,
  listDemoReferences,
} from "../seeds/seed.js";

const entities = [
  ["doctors", "Doctors"],
  ["services", "Services"],
  ["clinicSettings", "Clinic settings"],
  ["sampleAppointments", "Sample appointments"],
  ["sampleContactEnquiries", "Sample contact enquiries"],
];

function printError(error) {
  console.error(`\nSeed error: ${error.message}`);

  if (process.env.DEBUG_DATABASE && error.cause) {
    console.error(error.cause);
  }

  process.exitCode = 1;
}

function formatPath(filePath) {
  return filePath === ":memory:"
    ? filePath
    : path.relative(process.cwd(), filePath) || filePath;
}

function printReport(report) {
  for (const [key, label] of entities) {
    const entity = report.entities[key];
    console.log(
      `  ${label.padEnd(24)} ${String(entity.inserted).padStart(2)} inserted, ${String(entity.existing).padStart(2)} already present`,
    );
  }
}

function run() {
  // `db:seed` also applies any pending migrations, so a fresh clone can run it
  // as its very first database command.
  const { database, databasePath, migrations } = initializeDatabase();

  try {
    console.log(`Database:      ${formatPath(databasePath)}`);
    console.log(`Environment:   ${config.nodeEnv}`);

    if (migrations.applied.length === 0) {
      console.log("Migrations:    up to date");
    } else {
      console.log(`Migrations:    applied ${migrations.applied.length}`);
      for (const name of migrations.applied) {
        console.log(`  + ${name}`);
      }
    }

    const report = seedDemoData(database);

    console.log("\nDemonstration data:");
    printReport(report);
    console.log(
      `\n  Total: ${report.inserted} inserted, ${report.existing} already present (${report.total} managed records)` +
        "\n  Existing records were left untouched. Sample records are marked is_demo = 1" +
        "\n  and use DEMO- references; see shared/demo-content.mjs.",
    );
    console.log("\nSeeding complete.");
  } finally {
    closeDatabase(database);
  }
}

function showStatus() {
  const database = openDatabase(config.databasePath);

  try {
    const hasSeedSchema = database
      .prepare(
        "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'seed_runs'",
      )
      .get();

    console.log(`Database:      ${formatPath(config.databasePath)}`);
    console.log(`Environment:   ${config.nodeEnv}`);

    if (!hasSeedSchema) {
      console.log(
        "Seed schema:   not applied yet (run `npm run db:migrate` or `npm run db:seed`)",
      );
      return;
    }

    const summary = summarizeDemoData(database);
    const latestRun = database
      .prepare(
        "SELECT status, started_at, finished_at, summary FROM seed_runs WHERE name = 'demo-data' ORDER BY id DESC LIMIT 1",
      )
      .get();

    console.log(`Doctors:       ${summary.doctors}`);
    console.log(`Services:      ${summary.services}`);
    console.log(`  Related links: ${summary.relatedServices}`);
    console.log(
      `Clinic settings: ${summary.clinicSettingsPresent} present of ${summary.clinicSettingsManaged} managed by the seed`,
    );
    console.log(`Sample appointments:     ${summary.sampleAppointments}`);
    console.log(`Sample contact enquiries: ${summary.sampleContactEnquiries}`);

    if (latestRun) {
      console.log(
        `Latest seed run: ${latestRun.status} (started ${latestRun.started_at}${latestRun.finished_at ? `, finished ${latestRun.finished_at}` : ""})`,
      );
    } else {
      console.log("Latest seed run: none");
    }

    const references = listDemoReferences(database);
    for (const row of references.appointments) {
      console.log(`  appointment ${row.reference} (${row.status})`);
    }
    for (const row of references.contactEnquiries) {
      console.log(`  enquiry     ${row.reference} (${row.status})`);
    }
  } finally {
    closeDatabase(database);
  }
}

const command = process.argv[2] ?? "run";

try {
  if (command === "run" || command === "seed") {
    run();
  } else if (command === "status") {
    showStatus();
  } else {
    console.error("Usage: node src/scripts/seed.js <run|status>");
    console.error("Or run via npm: npm run db:seed | npm run db:seed:status");
    process.exitCode = 1;
  }
} catch (error) {
  if (error instanceof DatabaseError) {
    printError(error);
  } else {
    throw error;
  }
}
