import { config } from "../config/env.js";
import { openDatabase, closeDatabase, MEMORY_DATABASE } from "./connection.js";
import { runMigrations } from "./migrate.js";

/**
 * Open a connection and bring the schema up to date.
 *
 * Returns the connection and the initialisation result so callers (server
 * boot, CLI script, tests) can reuse the same database handle.
 *
 * @param {{ databasePath?: string, migrationsDirectory?: string }} [options]
 */
export function initializeDatabase(options = {}) {
  const databasePath = options.databasePath ?? config.databasePath;
  const isTransient = databasePath === MEMORY_DATABASE;
  const database = openDatabase(databasePath);

  try {
    const migrations = runMigrations(database, options.migrationsDirectory);
    return { database, databasePath, migrations };
  } catch (error) {
    closeDatabase(database);
    throw error;
  }
}

export default initializeDatabase;
