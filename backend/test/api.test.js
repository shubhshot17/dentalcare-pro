import assert from "node:assert/strict";
import { after, before, beforeEach, describe, test } from "node:test";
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

const validAppointment = {
  fullName: "Alex Morgan",
  email: "alex@example.com",
  phone: "+1 (555) 010-0140",
  serviceSlug: "general-dentistry",
  doctorSlug: "maya-chen",
  preferredDate: "2099-01-15",
  preferredTime: "09:00",
};

function postJson(path, body) {
  return fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("appointment and contact endpoints", () => {
  before(async () => {
    ({ database } = initializeDatabase({ databasePath: MEMORY_DATABASE }));
    setDatabase(database);

    // Seed matching service/doctor rows so foreign keys resolve.
    database
      .prepare("INSERT INTO services (slug, title) VALUES (?, ?)")
      .run("general-dentistry", "General Dentistry");
    database
      .prepare("INSERT INTO doctors (slug, name) VALUES (?, ?)")
      .run("maya-chen", "Dr. Maya Chen");

    server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  beforeEach(() => {
    database.prepare("DELETE FROM appointments").run();
    database.prepare("DELETE FROM contact_enquiries").run();
  });

  after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    clearDatabase();
    closeDatabase(database);
  });

  test("POST /api/appointments stores a pending request", async () => {
    const response = await postJson("/api/appointments", validAppointment);
    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.data.status, "pending");
    assert.ok(body.data.id > 0);

    const row = database
      .prepare("SELECT * FROM appointments WHERE id = ?")
      .get(body.data.id);
    assert.equal(row.patient_name, "Alex Morgan");
    assert.equal(row.service_id, 1);
    assert.equal(row.doctor_id, 1);
    assert.equal(row.status, "pending");
  });

  test("POST /api/appointments rejects invalid payloads with field errors", async () => {
    const response = await postJson("/api/appointments", {
      ...validAppointment,
      email: "not-an-email",
      serviceSlug: "made-up",
      preferredDate: "2000-01-01",
      preferredTime: "23:59",
    });
    const body = await response.json();

    assert.equal(response.status, 422);
    assert.ok(body.error.fields.email);
    assert.ok(body.error.fields.serviceSlug);
    assert.ok(body.error.fields.preferredDate);
    assert.ok(body.error.fields.preferredTime);
  });

  test("POST /api/appointments rejects a duplicate open request", async () => {
    assert.equal(
      (await postJson("/api/appointments", validAppointment)).status,
      201,
    );
    const duplicate = await postJson("/api/appointments", validAppointment);

    assert.equal(duplicate.status, 409);
  });

  test("POST /api/contact stores an enquiry", async () => {
    const response = await postJson("/api/contact", {
      name: "Jane Doe",
      email: "jane@example.com",
      phone: "555-123-4567",
      message: "Hello, I would like to ask about services.",
    });
    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.data.status, "new");

    const row = database
      .prepare("SELECT * FROM contact_enquiries WHERE id = ?")
      .get(body.data.id);
    assert.equal(row.name, "Jane Doe");
    assert.equal(row.status, "new");
  });

  test("POST /api/contact rejects a short message", async () => {
    const response = await postJson("/api/contact", {
      name: "Jane Doe",
      email: "jane@example.com",
      phone: "555-123-4567",
      message: "short",
    });
    const body = await response.json();

    assert.equal(response.status, 422);
    assert.ok(body.error.fields.message);
  });
});
