// Verify startup failure paths exit non-zero with clear messages.
import { spawnSync } from "node:child_process";

const cases = [
  {
    label: "production without CORS_ORIGINS",
    env: { NODE_ENV: "production", PORT: "3188" },
  },
  {
    label: "CORS wildcard",
    env: { NODE_ENV: "development", CORS_ORIGINS: "*", PORT: "3188" },
  },
  { label: "invalid PORT", env: { PORT: "not-a-port" } },
  { label: "invalid JSON_BODY_LIMIT", env: { JSON_BODY_LIMIT: "lots" } },
];

for (const { label, env } of cases) {
  const result = spawnSync(process.execPath, ["src/server.js"], {
    env: { ...process.env, ...env },
    encoding: "utf8",
    timeout: 5000,
  });
  const firstError =
    (result.stderr || result.stdout).split("\n").find((line) => line.trim()) ??
    "";
  console.log(`${label}: exit=${result.status} | ${firstError.trim()}`);
}
