/**
 * Database CLI.
 *
 *   npm run db:init     Create the database (if needed) and apply pending migrations
 *   npm run db:migrate  Alias for db:init
 *   npm run db:status   Show applied and pending migrations without changing anything
 *
 * Demonstration data is handled separately: npm run db:seed | db:seed:status
 */
import path from "node:path";
import { config } from "../config/env.js";
import {
  openDatabase,
  closeDatabase,
  initializeDatabase,
  discoverMigrations,
  DatabaseError,
} from "../database/index.js";

function printError(error) {
  console.error(`\nDatabase error: ${error.message}`);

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

function showStatus() {
  const database = openDatabase(config.databasePath);

  try {
    const files = discoverMigrations();
    const tableExists = database
      .prepare(
        "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'schema_migrations'",
      )
      .get();

    const applied = tableExists
      ? new Set(
          database
            .prepare("SELECT name FROM schema_migrations")
            .all()
            .map((row) => row.name),
        )
      : new Set();

    const pending = files.filter((name) => !applied.has(name));
    const foreignKeys = database.pragma("foreign_keys", { simple: true });
    const journalMode = database.pragma("journal_mode", { simple: true });
    const integrity = database.pragma("integrity_check", { simple: true });
    const foreignKeyViolations = database.pragma("foreign_key_check").length;

    console.log(`Database:      ${formatPath(config.databasePath)}`);
    console.log(`Environment:   ${config.nodeEnv}`);
    console.log(`Foreign keys:  ${foreignKeys ? "on" : "off"}`);
    console.log(`Journal mode:  ${journalMode}`);
    console.log(`Integrity:     ${integrity}${foreignKeyViolations ? `, ${foreignKeyViolations} foreign key violation(s)` : ""}`);
    console.log(
      `Migrations:    ${applied.size} applied, ${pending.length} pending`,
    );

    for (const name of files) {
      console.log(`  ${applied.has(name) ? "[applied]" : "[pending]"} ${name}`);
    }
  } finally {
    closeDatabase(database);
  }
}

function init() {
  const { database, databasePath, migrations } = initializeDatabase();

  try {
    const foreignKeys = database.pragma("foreign_keys", { simple: true });
    const journalMode = database.pragma("journal_mode", { simple: true });

    console.log(`Database:      ${formatPath(databasePath)}`);
    console.log(`Environment:   ${config.nodeEnv}`);
    console.log(`Foreign keys:  ${foreignKeys ? "on" : "off"}`);
    console.log(`Journal mode:  ${journalMode}`);

    if (migrations.applied.length === 0) {
      console.log("Migrations:    no pending migrations");
    } else {
      console.log(`Migrations:    applied ${migrations.applied.length}`);
      for (const name of migrations.applied) {
        console.log(`  + ${name}`);
      }
    }

    console.log("\nDatabase initialised.");
  } finally {
    closeDatabase(database);
  }
}

const command = process.argv[2];

try {
  if (command === "init") {
    init();
  } else if (command === "status") {
    showStatus();
  } else {
    console.error("Usage: node src/scripts/db.js <init|status>");
    console.error("Or run via npm: npm run db:migrate | npm run db:status");
    console.error("Seed demo data with: npm run db:seed | npm run db:seed:status");
    process.exitCode = 1;
  }
} catch (error) {
  if (error instanceof DatabaseError) {
    printError(error);
  } else {
    throw error;
  }
}
