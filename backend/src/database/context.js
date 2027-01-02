/**
 * Process-wide database handle set by the server at boot (and by tests).
 * Request handlers use `getDatabase()` instead of opening their own
 * connection, so there is exactly one SQLite connection per process.
 */
let currentDatabase = null;
let currentDatabasePath = null;

export function setDatabase(database, databasePath = null) {
  currentDatabase = database;
  currentDatabasePath = databasePath;
}

export function clearDatabase() {
  currentDatabase = null;
  currentDatabasePath = null;
}

export function getDatabase() {
  if (!currentDatabase) {
    throw new Error(
      "Database has not been initialised. Call initializeDatabase() and setDatabase() before serving requests.",
    );
  }

  return currentDatabase;
}

/**
 * The database handle, or `null` when it has not been initialised.
 * Used by the database connectivity check, which must report "unavailable"
 * rather than throw when there is no connection.
 */
export function getDatabaseOrNull() {
  return currentDatabase;
}

/** The path the database was initialised with (or null). */
export function getDatabasePath() {
  return currentDatabasePath;
}
