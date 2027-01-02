// Live startup smoke test: spawn `node src/server.js` on a test port and exercise the API.
import { spawn } from "node:child_process";

const port = 3187;
const env = {
  ...process.env,
  PORT: String(port),
  NODE_ENV: "development",
  CORS_ORIGINS: "http://localhost:5173",
  LOG_LEVEL: "info",
  REQUEST_LOGGING: "true",
};

const child = spawn(process.execPath, ["src/server.js"], {
  env,
  stdio: ["ignore", "pipe", "pipe"],
});
let output = "";
child.stdout.on("data", (d) => (output += d));
child.stderr.on("data", (d) => (output += d));

const base = `http://127.0.0.1:${port}`;
const waitFor = async () => {
  for (let i = 0; i < 50; i++) {
    try {
      const r = await fetch(`${base}/api/v1/health`);
      if (r.ok) return r;
    } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("server did not start:\n" + output);
};

const show = (label, r, body) => console.log(`${label}: ${r.status} ${body}`);

try {
  const health = await waitFor();
  const hb = await health.json();
  show("GET /api/v1/health", health, JSON.stringify(hb));
  console.log(
    "  headers: x-powered-by=",
    health.headers.get("x-powered-by"),
    "| x-request-id=",
    health.headers.get("x-request-id"),
    "| csp=",
    health.headers.get("content-security-policy"),
  );

  const ready = await fetch(`${base}/api/v1/health/ready`);
  show("GET /api/v1/health/ready", ready, await ready.text());

  const db = await fetch(`${base}/api/v1/health/database`);
  show("GET /api/v1/health/database", db, await db.text());

  const legacy = await fetch(`${base}/api/health`);
  show("GET /api/health (removed)", legacy, await legacy.text());

  const v2 = await fetch(`${base}/api/v2/health`);
  show("GET /api/v2/health", v2, await v2.text());

  const missing = await fetch(`${base}/api/v1/nope`);
  show("GET /api/v1/nope", missing, await missing.text());

  const badJson = await fetch(`${base}/api/v1/health`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{",
  });
  show("POST malformed JSON", badJson, await badJson.text());

  const tooBig = await fetch(`${base}/api/v1/health`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ padding: "x".repeat(200 * 1024) }),
  });
  show("POST 200kb body", tooBig, await tooBig.text());

  const corsOk = await fetch(`${base}/api/v1/health`, {
    headers: { origin: "http://localhost:5173" },
  });
  console.log(
    "CORS allowed origin ->",
    corsOk.headers.get("access-control-allow-origin"),
  );
  const corsBad = await fetch(`${base}/api/v1/health`, {
    headers: { origin: "https://evil.example" },
  });
  console.log(
    "CORS denied origin  ->",
    corsBad.headers.get("access-control-allow-origin"),
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  child.kill("SIGTERM");
  const code = await new Promise((resolve) =>
    child.on("exit", (c, sig) => resolve({ c, sig })),
  );
  await new Promise((r) => setTimeout(r, 300));
  console.log("server exit:", JSON.stringify(code));
  console.log("--- server output (last lines) ---");
  console.log(output.trim().split("\n").slice(-14).join("\n"));
}
