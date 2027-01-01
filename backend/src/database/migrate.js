import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseError } from "./errors.js";

const defaultMigrationsDirectory = fileURLToPath(
  new URL("../migrations", import.meta.url),
);

/** Migration files must sort deterministically: `NNN_description.sql`. */
const migrationFilenamePattern = /^\d+.*\.sql$/i;

/**
 * List migration files in execution order (ascending filename).
 * Underscore-prefixed files (e.g. README/_notes) are ignored.
 */
export function discoverMigrations(
  migrationsDirectory = defaultMigrationsDirectory,
) {
  let entries;

  try {
    entries = fs.readdirSync(migrationsDirectory, { withFileTypes: true });
  } catch (cause) {
    throw new DatabaseError(
      `Could not read the migrations directory "${migrationsDirectory}".`,
      { cause, code: "MIGRATIONS_DIRECTORY_ERROR" },
    );
  }

  return entries
    .filter(
      (entry) => entry.isFile() && migrationFilenamePattern.test(entry.name),
    )
    .map((entry) => entry.name)
    .sort();
}

function ensureMigrationsTable(database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function appliedMigrationNames(database) {
  const rows = database
    .prepare("SELECT name FROM schema_migrations ORDER BY name")
    .all();
  return new Set(rows.map((row) => row.name));
}

function validateMigrationFilename(name) {
  if (!migrationFilenamePattern.test(name)) {
    throw new DatabaseError(
      `Migration "${name}" must follow the "NNN_description.sql" naming convention.`,
      { code: "MIGRATION_FILENAME_ERROR" },
    );
  }
}

/**
 * Apply every pending migration in a single transaction.
 *
 * Each migration runs inside the same transaction as its bookkeeping insert,
 * so migrations are all-or-nothing. SQLite DDL is transactional; if a
 * migration contains statements that cannot run inside a transaction
 * (e.g. switching `journal_mode`), it will fail and roll back.
 *
 * @returns {{ applied: string[], skipped: string[] }}
 */
export function runMigrations(
  database,
  migrationsDirectory = defaultMigrationsDirectory,
) {
  const files = discoverMigrations(migrationsDirectory);

  if (database.inTransaction) {
    throw new DatabaseError(
      "Migrations cannot run inside an open transaction.",
      { code: "MIGRATION_TRANSACTION_ERROR" },
    );
  }

  ensureMigrationsTable(database);

  const alreadyApplied = appliedMigrationNames(database);
  const pending = files.filter((name) => !alreadyApplied.has(name));

  if (pending.length === 0) {
    return { applied: [], skipped: files };
  }

  const applyMigration = database.transaction((name) => {
    const sql = fs.readFileSync(path.join(migrationsDirectory, name), "utf8");

    try {
      database.exec(sql);
    } catch (cause) {
      throw new DatabaseError(`Migration "${name}" failed: ${cause.message}`, {
        cause,
        code: "MIGRATION_FAILED",
      });
    }

    database
      .prepare("INSERT INTO schema_migrations (name) VALUES (?)")
      .run(name);
  });

  const applied = [];

  for (const name of pending) {
    validateMigrationFilename(name);
    applyMigration(name);
    applied.push(name);
  }

  return { applied, skipped: files.filter((name) => alreadyApplied.has(name)) };
}

export default runMigrations;
