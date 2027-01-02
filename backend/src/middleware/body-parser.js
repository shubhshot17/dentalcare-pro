/**
 * Request body parsing with explicit size limits.
 *
 * JSON is the only body format the API accepts. The limit comes from
 * `JSON_BODY_LIMIT` (default 100kb) so it is explicit instead of implicit.
 * Oversized bodies are rejected with 413 by body-parser; the error handler
 * maps `entity.too.large` to the standard envelope. Malformed JSON is
 * rejected with 400 (`entity.parse.failed`).
 *
 * URL-encoded and multipart bodies are NOT parsed: `POST`ing
 * `application/x-www-form-urlencoded` leaves `request.body` undefined, which
 * the validation middleware treats as an empty body.
 */
import express from "express";
import { config } from "../config/env.js";

/**
 * @param {{ jsonBodyLimit?: string }} [options]
 */
export function createBodyParsers(options = {}) {
  const limit = options.jsonBodyLimit ?? config.jsonBodyLimit;

  return {
    json: express.json({ limit, strict: true, type: "application/json" }),
  };
}

export default createBodyParsers;
