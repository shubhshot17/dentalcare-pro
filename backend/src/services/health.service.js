/**
 * Health service.
 *
 * Two probes with different purposes:
 *
 *   getLiveness()  — "is the process up and serving requests?" Always cheap,
 *                    never touches the database. Used by `GET /api/v1/health`.
 *
 *   getReadiness() — "can the process do useful work?" Includes the database
 *                    connectivity check. Used by `GET /api/v1/health/ready`
 *                    (and reported as `dependencies.database` on the main
 *                    health endpoint).
 *
 * The main health endpoint reports the database state without failing the
 * process check, so monitoring can distinguish "API down" (no response)
 * from "API up, database unavailable" (503 on /ready, `database: unavailable`
 * on /health).
 */
import { checkDatabaseConnectivity } from "./database.service.js";

const startedAt = Date.now();

/** Process liveness information. */
export function getLiveness() {
  return {
    status: "ok",
    uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
    timestamp: new Date().toISOString(),
  };
}

/**
 * Database connectivity result in the shape the API reports.
 */
export function getDatabaseStatus() {
  const result = checkDatabaseConnectivity();

  return {
    status: result.status, // "connected" | "unavailable"
    latencyMs: result.latencyMs,
    migrations: result.migrations,
    ...(result.error ? { error: result.error } : {}),
  };
}

/**
 * Full readiness report. `ok` is false when any required dependency is
 * unavailable; the controller turns that into HTTP 503.
 */
export function getReadiness() {
  const liveness = getLiveness();
  const database = getDatabaseStatus();
  const ready = database.status === "connected";

  return {
    ready,
    report: {
      ...liveness,
      status: ready ? "ok" : "unavailable",
      dependencies: {
        database,
      },
    },
  };
}

export default { getLiveness, getDatabaseStatus, getReadiness };
