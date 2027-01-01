import { Router } from "express";
import { createContactEnquiry } from "../controllers/contact.controller.js";

const contactRoutes = Router();

contactRoutes.post("/", createContactEnquiry);

export default contactRoutes;
