/**
 * API v1 router. Mounted at `/api/v1` in `app.js`.
 *
 * Routes are grouped by resource. Each entry is a path prefix plus a router
 * module from `src/routes/`. Business resource routes (appointments,
 * contact, doctors, services, admin) are not implemented yet; add them here
 * as their controllers and validators land:
 *
 *   import appointmentsRoutes from "../appointments.routes.js";
 *   v1Routes.use("/appointments", appointmentsRoutes);
 */
import { Router } from "express";
import healthRoutes from "../health.routes.js";

/** The API version this router serves. */
export const API_VERSION = "1";
export const API_PREFIX = `/api/v${API_VERSION}`;

const v1Routes = Router();

v1Routes.use("/health", healthRoutes);

export default v1Routes;
