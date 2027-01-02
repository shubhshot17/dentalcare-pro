import assert from "node:assert/strict";
import express from "express";
import { after, before, beforeEach, describe, test } from "node:test";
import app, { createApp } from "../src/app.js";
import {
  config as defaultConfig,
  buildConfig,
  parseByteSize,
} from "../src/config/env.js";
import {
  initializeDatabase,
  closeDatabase,
  setDatabase,
  clearDatabase,
  MEMORY_DATABASE,
} from "../src/database/index.js";
import {
  ApiError,
  ErrorCode,
  HttpStatus,
  sendSuccess,
  sendNoContent,
} from "../src/core/index.js";
import { validate } from "../src/middleware/validate-request.js";
import { errorHandler } from "../src/middleware/error-handler.js";
import { createRequestLogger } from "../src/middleware/request-logger.js";
import { requestId } from "../src/middleware/request-id.js";
import { createLogger, configureLogger } from "../src/utils/logger.js";

let server;
let baseUrl;
let database;

/** Build a test config (in-memory DB, known CORS origins, silent logging). */
function testConfig(overrides = {}) {
  return {
    ...defaultConfig,
    nodeEnv: "test",
    corsOrigins: ["http://localhost:5173"],
    logLevel: "silent",
    requestLogging: false,
    jsonBodyLimit: "100kb",
    apiPrefix: "/api/v1",
    ...overrides,
  };
}

async function listen(testApp) {
  const instance = testApp.listen(0);
  await new Promise((resolve) => instance.once("listening", resolve));
  return {
    server: instance,
    url: `http://127.0.0.1:${instance.address().port}`,
    close: () =>
      new Promise((resolve, reject) =>
        instance.close((error) => (error ? reject(error) : resolve())),
      ),
  };
}

function postJson(url, body, headers = {}) {
  return fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

before(async () => {
  configureLogger({ level: "silent" });
  ({ database } = initializeDatabase({ databasePath: MEMORY_DATABASE }));
  setDatabase(database, MEMORY_DATABASE);

  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

beforeEach(() => {
  // Keep the shared context pointing at the in-memory database for every test.
  setDatabase(database, MEMORY_DATABASE);
});

after(async () => {
  await new Promise((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
  clearDatabase();
  closeDatabase(database);
});

describe("API versioning", () => {
  test("health is served under /api/v1", async () => {
    const response = await fetch(`${baseUrl}/api/v1/health`);
    assert.equal(response.status, 200);
  });

  test("the unversioned /api/health is gone and explains the version", async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
    assert.equal(body.error.code, ErrorCode.NOT_FOUND);
    assert.match(body.error.message, /\/api\/v1/);
  });

  test("unknown API versions report the supported version", async () => {
    const response = await fetch(`${baseUrl}/api/v2/health`);
    const body = await response.json();

    assert.equal(response.status, 404);
    assert.match(body.error.message, /supported API version: \/api\/v1/);
  });
});

describe("standard response envelope", () => {
  test("success responses are wrapped in { success, data, meta.requestId }", async () => {
    const response = await fetch(`${baseUrl}/api/v1/health`);
    const body = await response.json();

    assert.deepEqual(Object.keys(body).sort(), ["data", "meta", "success"]);
    assert.equal(body.success, true);
    assert.equal(body.meta.requestId, response.headers.get("x-request-id"));
  });

  test("error responses are wrapped in { success, error: { code, message }, meta }", async () => {
    const response = await fetch(`${baseUrl}/api/v1/does-not-exist`);
    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
    assert.equal(body.error.code, ErrorCode.NOT_FOUND);
    assert.equal(
      body.error.message,
      "Route not found: GET /api/v1/does-not-exist",
    );
    assert.equal(body.meta.requestId, response.headers.get("x-request-id"));
  });

  test("sendSuccess and sendNoContent send the standard shapes", async () => {
    const testApp = express();
    testApp.get("/ok", (_req, res) => sendSuccess(res, { hello: "world" }));
    testApp.get("/created", (_req, res) =>
      sendSuccess(res, { id: 1 }, { status: HttpStatus.CREATED }),
    );
    testApp.get("/empty", (_req, res) => sendNoContent(res));

    const instance = await listen(testApp);
    try {
      const ok = await fetch(`${instance.url}/ok`);
      assert.equal(ok.status, 200);
      assert.deepEqual((await ok.json()).data, { hello: "world" });

      const created = await fetch(`${instance.url}/created`);
      assert.equal(created.status, 201);

      const empty = await fetch(`${instance.url}/empty`);
      assert.equal(empty.status, 204);
      assert.equal(await empty.text(), "");
    } finally {
      await instance.close();
    }
  });
});

describe("centralised error handling", () => {
  async function withTestApp(setup) {
    const testApp = express();
    setup(testApp);
    testApp.use(errorHandler);
    return listen(testApp);
  }

  test("ApiError status, code, message and fields reach the client", async () => {
    const instance = await withTestApp((testApp) => {
      testApp.get("/fail", () => {
        throw new ApiError(HttpStatus.CONFLICT, "Already exists", {
          code: "DUPLICATE",
          fields: { email: "Already registered." },
          details: { id: 3 },
        });
      });
    });

    try {
      const response = await fetch(`${instance.url}/fail`);
      const body = await response.json();
      assert.equal(response.status, 409);
      assert.equal(body.error.code, "DUPLICATE");
      assert.equal(body.error.message, "Already exists");
      assert.deepEqual(body.error.fields, { email: "Already registered." });
      assert.deepEqual(body.error.details, { id: 3 });
    } finally {
      await instance.close();
    }
  });

  test("unexpected errors become a generic 500 without leaking internals", async () => {
    const instance = await withTestApp((testApp) => {
      testApp.get("/boom", () => {
        throw new Error("database password is hunter2");
      });
    });

    try {
      const response = await fetch(`${instance.url}/boom`);
      const body = await response.json();
      assert.equal(response.status, 500);
      assert.equal(body.success, false);
      assert.equal(body.error.code, ErrorCode.INTERNAL_SERVER_ERROR);
      assert.equal(body.error.message, "Internal server error");
      assert.doesNotMatch(JSON.stringify(body), /hunter2/);
    } finally {
      await instance.close();
    }
  });

  test("malformed JSON returns 400 INVALID_JSON", async () => {
    const response = await postJson(`${baseUrl}/api/v1/health`, "{");
    const body = await response.json();

    assert.equal(response.status, HttpStatus.BAD_REQUEST);
    assert.equal(body.success, false);
    assert.equal(body.error.code, ErrorCode.INVALID_JSON);
    assert.equal(body.error.message, "Invalid JSON request body");
  });

  test("errors thrown after the response started are handed to Express", async () => {
    const instance = await withTestApp((testApp) => {
      testApp.get("/late", (_req, res) => {
        res.status(200).json({ started: true });
        throw new Error("too late");
      });
    });

    try {
      // Express closes the socket after forwarding to its default handler;
      // the key is that the original response was not overwritten.
      const response = await fetch(`${instance.url}/late`).catch(() => null);
      if (response) {
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), { started: true });
      }
    } finally {
      await instance.close();
    }
  });
});

describe("request validation middleware", () => {
  test("validates, normalises and whitelists the body", async () => {
    const testApp = express();
    testApp.use(express.json());
    testApp.post(
      "/echo",
      validate({
        body: (input) => ({
          valid: typeof input.name === "string" && input.name.trim().length > 0,
          errors: { name: "Name is required." },
          data: { name: input.name.trim(), extra: "dropped" },
        }),
      }),
      (req, res) => res.json({ received: req.body }),
    );
    testApp.use(errorHandler);

    const instance = await listen(testApp);
    try {
      const ok = await postJson(`${instance.url}/echo`, {
        name: "  Ada  ",
        ignored: true,
      });
      assert.equal(ok.status, 200);
      assert.deepEqual(await ok.json(), {
        received: { name: "Ada", extra: "dropped" },
      });

      const bad = await postJson(`${instance.url}/echo`, { name: "   " });
      assert.equal(bad.status, 422);
      const body = await bad.json();
      assert.equal(body.error.code, ErrorCode.VALIDATION_ERROR);
      assert.deepEqual(body.error.fields, { name: "Name is required." });
    } finally {
      await instance.close();
    }
  });

  test("registered validators run by name through the error handler", async () => {
    const testApp = express();
    testApp.use(express.json());
    testApp.post("/contact", validate({ body: "contactEnquiry" }), (req, res) =>
      sendSuccess(res, req.body, { status: 201 }),
    );
    testApp.use(errorHandler);

    const instance = await listen(testApp);
    try {
      const bad = await postJson(`${instance.url}/contact`, {
        name: "Jane Doe",
        email: "not-an-email",
        phone: "555-123-4567",
        message: "short",
      });
      const body = await bad.json();
      assert.equal(bad.status, 422);
      assert.equal(body.error.code, ErrorCode.VALIDATION_ERROR);
      assert.ok(body.error.fields.email);
      assert.ok(body.error.fields.message);
    } finally {
      await instance.close();
    }
  });

  test("an unknown validator name fails immediately", () => {
    assert.throws(
      () => validate({ body: "notARealValidator" }),
      /Unknown validator/,
    );
  });

  test("query and params are validated into response.locals", async () => {
    const testApp = express();
    testApp.get(
      "/items/:id",
      validate({
        params: (input) => ({
          valid: /^\d+$/.test(input.id),
          errors: { id: "Must be numeric." },
          data: { id: Number(input.id) },
        }),
        query: (input) => ({
          valid: input.page === undefined || /^\d+$/.test(input.page),
          errors: { page: "Must be numeric." },
          data: { page: Number(input.page ?? 1) },
        }),
      }),
      (_req, res) =>
        res.json({
          params: res.locals.validatedParams,
          query: res.locals.validatedQuery,
        }),
    );
    testApp.use(errorHandler);

    const instance = await listen(testApp);
    try {
      const good = await fetch(`${instance.url}/items/42?page=2`);
      assert.equal(good.status, 200);
      assert.deepEqual(await good.json(), {
        params: { id: 42 },
        query: { page: 2 },
      });

      const bad = await fetch(`${instance.url}/items/abc`);
      assert.equal(bad.status, 422);
    } finally {
      await instance.close();
    }
  });
});

describe("request logging and request IDs", () => {
  test("logs one structured line per request without bodies or headers", async () => {
    const lines = [];
    const stream = { write: (line) => lines.push(line) };
    const requestLogger = createRequestLogger({ enabled: true });
    const testApp = express();
    testApp.use(requestId);
    testApp.use(requestLogger);
    testApp.post("/log", (_req, res) => res.status(201).json({ ok: true }));
    testApp.post("/fail", () => {
      throw new Error("boom");
    });
    testApp.use(errorHandler);

    const instance = await listen(testApp);
    // Route the process logger into the captured stream for this test.
    configureLogger({ level: "info", json: true, stream });
    try {
      const response = await postJson(`${instance.url}/log`, {
        secret: "should-not-be-logged",
      });
      await response.json();
      await new Promise((resolve) => setTimeout(resolve, 10));

      const failed = await postJson(`${instance.url}/fail`, {});
      await failed.json();
      await new Promise((resolve) => setTimeout(resolve, 10));

      const logLines = lines
        .join("")
        .trim()
        .split("\n")
        .filter(Boolean)
        .map((line) => JSON.parse(line));

      // Each request produces a request-completion line (identified by
      // durationMs). The failing request also produces an error-handler line.
      const requestLines = logLines.filter((line) => typeof line.durationMs === "number");
      const errorLines = logLines.filter(
        (line) => line.level === "error" && line.message === "request failed with an unexpected error",
      );
      assert.equal(requestLines.length, 2);
      assert.equal(errorLines.length, 1);

      const [okLine, failLine] = requestLines;
      assert.equal(okLine.message, "request completed");
      assert.equal(okLine.method, "POST");
      assert.equal(okLine.path, "/log");
      assert.equal(okLine.status, 201);
      assert.equal(typeof okLine.durationMs, "number");
      assert.ok(okLine.requestId);
      assert.equal(JSON.stringify(okLine).includes("should-not-be-logged"), false);

      assert.equal(failLine.message, "request failed");
      assert.equal(failLine.status, 500);
      assert.equal(errorLines[0].status, 500);
      assert.equal(errorLines[0].code, ErrorCode.INTERNAL_SERVER_ERROR);
      assert.match(errorLines[0].stack ?? "", /boom/);
    } finally {
      restoreLogger();
      await instance.close();
    }
  });

  test("echoes a safe client X-Request-Id and replaces unsafe values", async () => {
    const safe = await fetch(`${baseUrl}/api/v1/health`, {
      headers: { "x-request-id": "client-trace-1234" },
    });
    assert.equal(safe.headers.get("x-request-id"), "client-trace-1234");

    // A too-short or awkward-looking ID is replaced with a generated UUID.
    const unsafe = await fetch(`${baseUrl}/api/v1/health`, {
      headers: { "x-request-id": "bad id!" },
    });
    const echoed = unsafe.headers.get("x-request-id");
    assert.notEqual(echoed, "bad id!");
    assert.match(echoed, /^[0-9a-f-]{36}$/);
  });

  test("the logger filters by level", () => {
    const lines = [];
    const log = createLogger({
      level: "warn",
      stream: { write: (line) => lines.push(line) },
    });
    log.info("ignored");
    log.warn("kept", { a: 1 });
    assert.equal(lines.length, 1);
    assert.match(lines[0], /kept/);
  });
});

/** Restore the silent test logger after a test swapped it. */
function restoreLogger() {
  configureLogger({ level: "silent" });
}

describe("Helmet security headers", () => {
  test("sets security headers and hides X-Powered-By", async () => {
    const response = await fetch(`${baseUrl}/api/v1/health`);

    assert.equal(response.headers.get("x-powered-by"), null);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.equal(response.headers.get("x-frame-options"), "SAMEORIGIN");
    assert.equal(response.headers.get("referrer-policy"), "no-referrer");
    assert.equal(
      response.headers.get("cross-origin-resource-policy"),
      "cross-origin",
    );
    assert.match(
      response.headers.get("content-security-policy") ?? "",
      /default-src 'none'/,
    );
  });
});

describe("CORS allowlist", () => {
  test("allows a listed origin and reflects it", async () => {
    const response = await fetch(`${baseUrl}/api/v1/health`, {
      headers: { origin: "http://localhost:5173" },
    });

    assert.equal(response.status, 200);
    assert.equal(
      response.headers.get("access-control-allow-origin"),
      "http://localhost:5173",
    );
    assert.notEqual(
      response.headers.get("access-control-allow-credentials"),
      "true",
    );
  });

  test("does not grant CORS headers to an unlisted origin", async () => {
    const response = await fetch(`${baseUrl}/api/v1/health`, {
      headers: { origin: "https://evil.example" },
    });

    assert.equal(response.status, 200);
    assert.equal(response.headers.get("access-control-allow-origin"), null);
  });

  test("answers preflight requests for allowed origins only", async () => {
    const allowed = await fetch(`${baseUrl}/api/v1/health`, {
      method: "OPTIONS",
      headers: {
        origin: "http://localhost:5173",
        "access-control-request-method": "POST",
        "access-control-request-headers": "content-type",
      },
    });
    assert.equal(allowed.status, 204);
    assert.equal(
      allowed.headers.get("access-control-allow-origin"),
      "http://localhost:5173",
    );
    assert.match(
      allowed.headers.get("access-control-allow-methods") ?? "",
      /POST/,
    );

    const denied = await fetch(`${baseUrl}/api/v1/health`, {
      method: "OPTIONS",
      headers: {
        origin: "https://evil.example",
        "access-control-request-method": "POST",
      },
    });
    assert.equal(denied.headers.get("access-control-allow-origin"), null);
  });

  test("CORS configuration comes from the environment", async () => {
    const config = buildConfig({
      NODE_ENV: "production",
      CORS_ORIGINS: "https://app.example.com, https://admin.example.com",
    });
    assert.deepEqual(config.corsOrigins, [
      "https://app.example.com",
      "https://admin.example.com",
    ]);

    const testApp = createApp(config, { requestLogging: false });
    const instance = await listen(testApp);
    try {
      const allowed = await fetch(`${instance.url}/api/v1/health`, {
        headers: { origin: "https://admin.example.com" },
      });
      assert.equal(
        allowed.headers.get("access-control-allow-origin"),
        "https://admin.example.com",
      );

      const denied = await fetch(`${instance.url}/api/v1/health`, {
        headers: { origin: "http://localhost:5173" },
      });
      assert.equal(denied.headers.get("access-control-allow-origin"), null);
    } finally {
      await instance.close();
    }
  });

  test("rejects wildcard or malformed origins and requires CORS_ORIGINS in production", () => {
    assert.throws(
      () => buildConfig({ NODE_ENV: "production", CORS_ORIGINS: "*" }),
      /explicit origins/,
    );
    assert.throws(
      () => buildConfig({ NODE_ENV: "production", CORS_ORIGINS: "" }),
      /CORS_ORIGINS must be set in production/,
    );
    assert.throws(
      () => buildConfig({ NODE_ENV: "development", CORS_ORIGINS: "not a url" }),
      /not a valid origin/,
    );
    assert.throws(
      () =>
        buildConfig({
          NODE_ENV: "development",
          CORS_ORIGINS: "http://localhost:5173/",
        }),
      /no path, query, or trailing slash/,
    );
  });
});

describe("request body size limits", () => {
  test("JSON bodies over the limit are rejected with 413", async () => {
    const config = testConfig({ jsonBodyLimit: "1kb" });
    const testApp = createApp(config, { requestLogging: false });
    const instance = await listen(testApp);

    try {
      const big = postJson(`${instance.url}/api/v1/health`, {
        padding: "x".repeat(2048),
      });
      const response = await big;
      const body = await response.json();

      assert.equal(response.status, 413);
      assert.equal(body.success, false);
      assert.equal(body.error.code, ErrorCode.PAYLOAD_TOO_LARGE);
      assert.equal(body.error.message, "Request body is too large");
    } finally {
      await instance.close();
    }
  });

  test("a body within the limit is parsed normally", async () => {
    const config = testConfig({ jsonBodyLimit: "1kb" });
    const testApp = createApp(config, { requestLogging: false });
    const instance = await listen(testApp);

    try {
      const response = await postJson(`${instance.url}/api/v1/health`, {
        ok: true,
      });
      // The health route only handles GET: the body was accepted, then the
      // request is a 404 because there is no POST route.
      assert.equal(response.status, 404);
      assert.equal((await response.json()).error.code, ErrorCode.NOT_FOUND);
    } finally {
      await instance.close();
    }
  });

  test("parseByteSize understands Express-style byte sizes", () => {
    assert.equal(parseByteSize("100kb"), 102400);
    assert.equal(parseByteSize("1mb"), 1048576);
    assert.equal(parseByteSize("512"), 512);
    assert.throws(() => parseByteSize("lots"), /byte size/);
    assert.throws(() => configAndLimit("0kb"), /at least 1 byte/);
  });
});

function configAndLimit(limit) {
  return buildConfig({ NODE_ENV: "test", JSON_BODY_LIMIT: limit })
    .jsonBodyLimit;
}
