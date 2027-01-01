import app from "./app.js";
import { config } from "./config/env.js";
import {
  initializeDatabase,
  closeDatabase,
  setDatabase,
  clearDatabase,
  DatabaseError,
} from "./database/index.js";

let database;

try {
  const initialized = initializeDatabase();
  database = initialized.database;
  setDatabase(database);
} catch (error) {
  if (error instanceof DatabaseError) {
    console.error(`DentalCare Pro API could not start: ${error.message}`);
    if (error.cause) {
      console.error(error.cause);
    }
    process.exit(1);
  }
  throw error;
}

const server = app.listen(config.port, () => {
  console.log(
    `DentalCare Pro API listening on port ${config.port} (${config.nodeEnv})`,
  );
});

function shutdown(signal) {
  console.log(`\n${signal} received, shutting down.`);

  server.close(() => {
    clearDatabase();
    closeDatabase(database);
    process.exit(0);
  });

  // Force exit if connections do not drain in time.
  setTimeout(() => {
    console.error("Shutdown timed out; forcing exit.");
    process.exit(1);
  }, 5000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
