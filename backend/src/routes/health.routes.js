/**
 * Health routes (mounted under /api/v1/health).
 *
 *   GET /api/v1/health            Liveness + dependency summary
 *   GET /api/v1/health/ready      Readiness (503 when the database is down)
 *   GET /api/v1/health/database   Database connectivity check
 */
import { Router } from "express";
import {
  getHealth,
  getHealthReady,
  getHealthDatabase,
} from "../controllers/health.controller.js";

const healthRoutes = Router();

healthRoutes.get("/", getHealth);
healthRoutes.get("/ready", getHealthReady);
healthRoutes.get("/database", getHealthDatabase);

export default healthRoutes;
