/**
 * Process-wide database handle set by the server at boot (and by tests).
 * Request handlers use `getDatabase()` instead of opening their own
 * connection, so there is exactly one SQLite connection per process.
 */
let currentDatabase = null;

export function setDatabase(database) {
  currentDatabase = database;
}

export function clearDatabase() {
  currentDatabase = null;
}

export function getDatabase() {
  if (!currentDatabase) {
    throw new Error(
      "Database has not been initialised. Call initializeDatabase() and setDatabase() before serving requests.",
    );
  }

  return currentDatabase;
}
