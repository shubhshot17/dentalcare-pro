import { fileURLToPath } from "node:url";
import path from "node:path";
import dotenv from "dotenv";

const backendRoot = fileURLToPath(new URL("../..", import.meta.url));

// Load backend/.env regardless of the directory the process was started from.
dotenv.config({ path: path.resolve(backendRoot, ".env") });

export class ConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = "ConfigError";
    this.code = "CONFIG_ERROR";
  }
}

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

/** Read an environment variable. `env` is injectable for tests. */
function read(env, name) {
  const value = env[name];
  return isBlank(value) ? undefined : String(value).trim();
}

function parsePort(env, name, fallback) {
  const raw = read(env, name);
  if (raw === undefined) {
    return fallback;
  }

  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new ConfigError(`${name} must be an integer between 1 and 65535.`);
  }
  return port;
}

function parseNodeEnv(env) {
  const nodeEnv = read(env, "NODE_ENV") ?? "development";
  const allowed = ["development", "test", "production"];
  if (!allowed.includes(nodeEnv)) {
    throw new ConfigError(`NODE_ENV must be one of ${allowed.join(", ")}.`);
  }
  return nodeEnv;
}

function parseBoolean(env, name, fallback) {
  const raw = read(env, name);
  if (raw === undefined) {
    return fallback;
  }
  if (["true", "1", "yes", "on"].includes(raw.toLowerCase())) {
    return true;
  }
  if (["false", "0", "no", "off"].includes(raw.toLowerCase())) {
    return false;
  }
  throw new ConfigError(`${name} must be a boolean ("true" or "false").`);
}

/**
 * Parse a byte size such as "100kb", "1mb", or "16384" (bytes).
 * Follows the syntax accepted by Express' body-parser.
 */
export function parseByteSize(value, name = "size") {
  const match = /^(\d+(?:\.\d+)?)\s*(b|kb|mb|gb)?$/i.exec(String(value).trim());
  if (!match) {
    throw new ConfigError(
      `${name} must be a byte size such as "100kb" or "1mb".`,
    );
  }

  const amount = Number(match[1]);
  const unit = (match[2] ?? "b").toLowerCase();
  const multiplier = { b: 1, kb: 1024, mb: 1024 ** 2, gb: 1024 ** 3 }[unit];
  const bytes = Math.floor(amount * multiplier);

  if (!Number.isFinite(bytes) || bytes < 1) {
    throw new ConfigError(`${name} must be at least 1 byte.`);
  }
  return bytes;
}

/** Format bytes as the string Express expects, e.g. "100kb". */
export function formatByteSize(bytes) {
  if (bytes % 1024 ** 2 === 0) return `${bytes / 1024 ** 2}mb`;
  if (bytes % 1024 === 0) return `${bytes / 1024}kb`;
  return `${bytes}b`;
}

function parseCorsOrigins(env, nodeEnv) {
  const raw = read(env, "CORS_ORIGINS");

  // Defaults are only for local development and tests. Production must set
  // CORS_ORIGINS explicitly; see below.
  const defaults = {
    development: ["http://localhost:5173", "http://127.0.0.1:5173"],
    test: ["http://localhost:5173"],
    production: [],
  };

  const origins = (raw === undefined ? defaults[nodeEnv] : raw.split(","))
    .map((origin) => origin.trim())
    .filter(Boolean);

  const unique = [...new Set(origins)];

  for (const origin of unique) {
    if (origin === "*" || origin === "null") {
      throw new ConfigError(
        'CORS_ORIGINS must list explicit origins (scheme://host[:port]); wildcards and "null" are not allowed.',
      );
    }

    let url;
    try {
      url = new URL(origin);
    } catch {
      throw new ConfigError(
        `CORS_ORIGINS entry "${origin}" is not a valid origin (expected e.g. https://app.example.com).`,
      );
    }

    if (!["http:", "https:"].includes(url.protocol) || url.origin !== origin) {
      throw new ConfigError(
        `CORS_ORIGINS entry "${origin}" must be an origin with no path, query, or trailing slash.`,
      );
    }
  }

  if (nodeEnv === "production" && unique.length === 0) {
    throw new ConfigError(
      "CORS_ORIGINS must be set in production (comma-separated list of allowed origins).",
    );
  }

  return unique;
}

function parseLogLevel(env, nodeEnv) {
  const raw = read(env, "LOG_LEVEL");
  const allowed = ["debug", "info", "warn", "error", "silent"];
  if (raw !== undefined) {
    if (!allowed.includes(raw.toLowerCase())) {
      throw new ConfigError(`LOG_LEVEL must be one of ${allowed.join(", ")}.`);
    }
    return raw.toLowerCase();
  }
  return nodeEnv === "test" ? "silent" : "info";
}

function parseTrustProxy(env, nodeEnv) {
  const raw = read(env, "TRUST_PROXY");
  if (raw === undefined) {
    // Behind a reverse proxy in production you normally want "1".
    return nodeEnv === "production" ? 1 : false;
  }
  if (raw.toLowerCase() === "false") return false;
  if (raw.toLowerCase() === "true") return true;
  const hops = Number(raw);
  return Number.isInteger(hops) && hops >= 0 ? hops : raw;
}

/**
 * Build the application config from an environment object.
 * Exported so tests can build configs for any environment without touching
 * `process.env`.
 */
export function buildConfig(env = process.env) {
  const nodeEnv = parseNodeEnv(env);

  const port = parsePort(env, "PORT", 3000);

  // Relative DATABASE_PATH values are resolved against the backend directory,
  // so the database location does not depend on the working directory.
  const databasePath = path.resolve(
    backendRoot,
    read(env, "DATABASE_PATH") || path.join("data", "dentalcare.sqlite"),
  );

  const jsonBodyLimitBytes = parseByteSize(
    read(env, "JSON_BODY_LIMIT") ?? "100kb",
    "JSON_BODY_LIMIT",
  );

  return {
    port,
    nodeEnv,
    databasePath,
    corsOrigins: parseCorsOrigins(env, nodeEnv),
    jsonBodyLimit: formatByteSize(jsonBodyLimitBytes),
    jsonBodyLimitBytes,
    logLevel: parseLogLevel(env, nodeEnv),
    requestLogging: parseBoolean(env, "REQUEST_LOGGING", true),
    trustProxy: parseTrustProxy(env, nodeEnv),
    apiVersion: "1",
    apiPrefix: "/api/v1",
  };
}

let cachedConfig = null;

/**
 * The process config, built on first use from `process.env`.
 *
 * Built lazily so importing this module (e.g. to call `buildConfig()` in tests
 * or to catch a `ConfigError` at startup) never throws as a side effect of
 * the import. Every consumer reads the same cached object.
 */
export function getConfig() {
  if (!cachedConfig) {
    cachedConfig = buildConfig();
  }
  return cachedConfig;
}

/** Reset the cached config (tests only). */
export function resetConfig() {
  cachedConfig = null;
}

/**
 * Convenience proxy to the process config, so modules can
 * `import { config }` and use `config.port` etc.
 * Reading any property triggers `getConfig()`; invalid configuration throws
 * `ConfigError` at that point.
 */
export const config = new Proxy(
  {},
  {
    get(_target, property) {
      const value = getConfig()[property];
      return typeof value === "function" ? value.bind(getConfig()) : value;
    },
    has(_target, property) {
      return property in getConfig();
    },
    ownKeys() {
      return Reflect.ownKeys(getConfig());
    },
    getOwnPropertyDescriptor() {
      return { enumerable: true, configurable: true, value: undefined };
    },
  },
);
