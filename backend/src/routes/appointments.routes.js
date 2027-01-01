import { Router } from "express";
import { createAppointmentRequest } from "../controllers/appointments.controller.js";

const appointmentsRoutes = Router();

appointmentsRoutes.post("/", createAppointmentRequest);

export default appointmentsRoutes;
