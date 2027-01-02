import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import app from "../src/app.js";
import {
  initializeDatabase,
  closeDatabase,
  setDatabase,
  clearDatabase,
  MEMORY_DATABASE,
} from "../src/database/index.js";

let server;
let baseUrl;
let database;

before(async () => {
  ({ database } = initializeDatabase({ databasePath: MEMORY_DATABASE }));
  setDatabase(database, MEMORY_DATABASE);
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  clearDatabase();
  closeDatabase(database);
});

describe("health endpoints", () => {
  test("GET /api/v1/health returns the liveness status and database state", async () => {
    const response = await fetch(`${baseUrl}/api/v1/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.status, "ok");
    assert.equal(typeof body.data.uptimeSeconds, "number");
    assert.equal(typeof body.data.timestamp, "string");
    assert.equal(body.data.dependencies.database.status, "connected");
    assert.ok(body.meta.requestId);
  });

  test("GET /api/v1/health/ready returns 200 when the database is connected", async () => {
    const response = await fetch(`${baseUrl}/api/v1/health/ready`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.status, "ok");
    assert.equal(body.data.dependencies.database.status, "connected");
  });

  test("GET /api/v1/health/database performs the database connectivity check", async () => {
    const response = await fetch(`${baseUrl}/api/v1/health/database`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.status, "connected");
    assert.ok(body.data.migrations > 0);
    assert.equal(typeof body.data.latencyMs, "number");
  });

  test("readiness reports 503 when no database connection is available", async () => {
    // Take the database handle away from the shared context (simulates a
    // failed / closed connection) and restore it afterwards.
    setDatabase(database, MEMORY_DATABASE);
    clearDatabase();

    try {
      const ready = await fetch(`${baseUrl}/api/v1/health/ready`);
      const readyBody = await ready.json();
      assert.equal(ready.status, 503);
      assert.equal(readyBody.success, true);
      assert.equal(readyBody.data.status, "unavailable");
      assert.equal(readyBody.data.dependencies.database.status, "unavailable");

      // Liveness itself stays 200 — the process is up, only /ready fails.
      const health = await fetch(`${baseUrl}/api/v1/health`);
      const healthBody = await health.json();
      assert.equal(health.status, 200);
      assert.equal(healthBody.data.status, "ok");
      assert.equal(healthBody.data.dependencies.database.status, "unavailable");
    } finally {
      setDatabase(database, MEMORY_DATABASE);
    }
  });
});
