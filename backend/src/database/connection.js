import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { config } from "../config/env.js";
import { DatabaseError } from "./errors.js";

/** The in-memory SQLite target used by tests. */
export const MEMORY_DATABASE = ":memory:";

function isMemoryTarget(target) {
  return target === MEMORY_DATABASE;
}

function ensureParentDirectory(target) {
  if (isMemoryTarget(target)) {
    return;
  }

  const directory = path.dirname(target);

  try {
    fs.mkdirSync(directory, { recursive: true });
  } catch (cause) {
    throw new DatabaseError(
      `Could not create the database directory "${directory}". Check that DATABASE_PATH is writable.`,
      { cause, code: "DATABASE_DIRECTORY_ERROR" },
    );
  }
}

/**
 * Apply the SQLite settings used for every connection.
 *
 * - foreign_keys: enforce FK constraints (off by default in SQLite)
 * - journal_mode: WAL for concurrent readers; not applicable to :memory:
 * - busy_timeout: wait briefly instead of failing when another connection holds a lock
 * - synchronous: NORMAL is the recommended pairing with WAL
 * - temp_store: keep temporary tables/indexes in memory
 */
function applyPragmas(database, target) {
  database.pragma("foreign_keys = ON");
  database.pragma("busy_timeout = 5000");
  database.pragma("synchronous = NORMAL");
  database.pragma("temp_store = MEMORY");

  if (!isMemoryTarget(target)) {
    database.pragma("journal_mode = WAL");
  }
}

/**
 * Open a SQLite connection and configure it.
 *
 * @param {string} [databasePath] Absolute path, or ':memory:'.
 * @returns {import('better-sqlite3').Database}
 */
export function openDatabase(databasePath = config.databasePath) {
  const target = databasePath || config.databasePath;

  ensureParentDirectory(target);

  let database;

  try {
    database = new Database(target);
  } catch (cause) {
    throw new DatabaseError(
      `Could not open the SQLite database at "${target}". Check DATABASE_PATH and file permissions.`,
      { cause, code: "DATABASE_OPEN_ERROR" },
    );
  }

  try {
    applyPragmas(database, target);
  } catch (cause) {
    database.close();
    throw new DatabaseError(
      `Could not configure SQLite settings for "${target}".`,
      { cause, code: "DATABASE_PRAGMA_ERROR" },
    );
  }

  return database;
}

/** Close a connection, ignoring an already-closed handle. */
export function closeDatabase(database) {
  if (database?.open) {
    database.close();
  }
}

export default openDatabase;
