/**
 * Server entry point.
 *
 * Validates configuration first, configures the logger, opens the database,
 * then starts the HTTP server. Startup problems (invalid configuration,
 * database failure, port already in use) exit with a clear message and a
 * non-zero status. SIGINT/SIGTERM shut down gracefully.
 */
import { buildConfig, ConfigError } from "./config/env.js";
import { configureLogger, logger } from "./utils/logger.js";
import {
  initializeDatabase,
  closeDatabase,
  setDatabase,
  clearDatabase,
  DatabaseError,
} from "./database/index.js";

function failStartup(message, error) {
  console.error(`DentalCare Pro API could not start: ${message}`);
  if (error?.cause) {
    console.error(error.cause);
  }
  process.exit(1);
}

// Validate configuration before anything else so an invalid .env produces a
// clear message instead of an unhandled module-load stack trace.
let config;
try {
  config = buildConfig();
} catch (error) {
  if (error instanceof ConfigError) {
    failStartup(error.message, error);
  }
  throw error;
}

configureLogger({
  level: config.logLevel,
  json: config.nodeEnv === "production",
});

let database;
let app;

try {
  const initialized = initializeDatabase();
  database = initialized.database;
  setDatabase(database, initialized.databasePath);
  // Imported after config validation so a configuration error is reported
  // through failStartup() instead of as an unhandled module-load stack trace.
  ({ default: app } = await import("./app.js"));
} catch (error) {
  if (error instanceof ConfigError || error instanceof DatabaseError) {
    failStartup(error.message, error);
  }
  throw error;
}

const server = app.listen(config.port, () => {
  logger.info("DentalCare Pro API listening", {
    port: config.port,
    env: config.nodeEnv,
    api: config.apiPrefix,
    corsOrigins: config.corsOrigins,
  });
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    logger.error(`Port ${config.port} is already in use.`, { port: config.port });
  } else {
    logger.error("HTTP server error", { error: error.message });
  }
  clearDatabase();
  closeDatabase(database);
  process.exit(1);
});

let shuttingDown = false;

function shutdown(signal) {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;

  logger.info(`${signal} received, shutting down.`);

  server.close(() => {
    clearDatabase();
    closeDatabase(database);
    logger.info("Shutdown complete.");
    process.exit(0);
  });

  // Force exit if connections do not drain in time.
  setTimeout(() => {
    logger.error("Shutdown timed out; forcing exit.");
    process.exit(1);
  }, 5000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
