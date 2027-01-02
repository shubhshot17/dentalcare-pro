/**
 * Database service: the single place that answers "is the database reachable
 * and ready?".
 *
 * The health endpoint uses `checkDatabaseConnectivity()`. Other services can
 * rely on it too (e.g. a readiness gate before handling a request). The
 * check is read-only and cheap: a `SELECT 1` round-trip, a foreign-key check,
 * and a count of applied migrations, all against the process-wide connection
 * set with `setDatabase()`.
 */
import { getDatabaseOrNull, getDatabasePath } from "../database/context.js";
import { log } from "../utils/logger.js";

/** Number of applied migrations recorded in `schema_migrations` (0 if missing). */
function migrationCount(database) {
  try {
    const row = database
      .prepare("SELECT COUNT(*) AS count FROM schema_migrations")
      .get();
    return Number(row?.count ?? 0);
  } catch {
    return 0;
  }
}

/**
 * Check database connectivity.
 *
 * @param {{ database?: import('better-sqlite3').Database | null, databasePath?: string | null }} [options]
 *   `database` defaults to the process-wide handle (or null if uninitialised).
 *   Passing an explicit handle is handy for tests.
 * @returns {{
 *   ok: boolean,
 *   status: 'connected' | 'unavailable',
 *   database: string,
 *   latencyMs: number,
 *   migrations: number,
 *   error?: string,
 * }}
 */
export function checkDatabaseConnectivity(options = {}) {
  const database =
    options.database !== undefined ? options.database : getDatabaseOrNull();
  const databasePath =
    options.databasePath !== undefined
      ? options.databasePath
      : getDatabasePath();
  const startedAt = performance.now();

  const base = {
    database: databasePath ?? "unknown",
    migrations: 0,
  };

  if (!database || !database.open) {
    return {
      ok: false,
      status: "unavailable",
      ...base,
      latencyMs: Math.round(performance.now() - startedAt),
      error: "Database connection is not initialised.",
    };
  }

  try {
    const probe = database.prepare("SELECT 1 AS ok").get();
    if (!probe || probe.ok !== 1) {
      throw new Error("Database probe returned an unexpected result.");
    }

    const fkViolations = database.pragma("foreign_key_check").length;
    const migrations = migrationCount(database);

    if (fkViolations > 0) {
      throw new Error(`Database has ${fkViolations} foreign key violation(s).`);
    }

    return {
      ok: true,
      status: "connected",
      ...base,
      latencyMs: Math.round(performance.now() - startedAt),
      migrations,
    };
  } catch (error) {
    log.warn("Database connectivity check failed", { error: error.message });

    return {
      ok: false,
      status: "unavailable",
      ...base,
      latencyMs: Math.round(performance.now() - startedAt),
      error:
        process.env.NODE_ENV === "production"
          ? "Database check failed."
          : error.message,
    };
  }
}

export default checkDatabaseConnectivity;
