/**
 * Health controller.
 *
 * Thin: it calls the health service and sends the result through the
 * standard response envelope. No business logic lives here.
 */
import { HttpStatus, sendSuccess } from "../core/index.js";
import { getLiveness, getReadiness } from "../services/health.service.js";

/**
 * GET /api/v1/health
 * Liveness probe. Returns 200 whenever the process is serving requests.
 * `dependencies.database` reports the database state; check `/health/ready`
 * for a probe that fails when the database is unavailable.
 */
export function getHealth(request, response) {
  const { dependencies } = getReadiness().report;

  return sendSuccess(response, {
    ...getLiveness(),
    dependencies,
  });
}

/**
 * GET /api/v1/health/ready
 * Readiness probe. Returns 200 when the database is reachable, 503 otherwise.
 */
export function getHealthReady(_request, response) {
  const { ready, report } = getReadiness();

  return sendSuccess(response, report, {
    status: ready ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE,
  });
}

/**
 * GET /api/v1/health/database
 * Database connectivity check on its own.
 */
export function getHealthDatabase(_request, response) {
  const { ready, report } = getReadiness();

  return sendSuccess(response, report.dependencies.database, {
    status: ready ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE,
  });
}

export default { getHealth, getHealthReady, getHealthDatabase };
