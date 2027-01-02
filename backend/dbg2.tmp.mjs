import {
  initializeDatabase,
  setDatabase,
  clearDatabase,
  getDatabaseOrNull,
  MEMORY_DATABASE,
} from "./src/database/index.js";
import { checkDatabaseConnectivity } from "./src/services/database.service.js";

const { database } = initializeDatabase({ databasePath: MEMORY_DATABASE });
setDatabase(database, MEMORY_DATABASE);
console.log("before clear:", checkDatabaseConnectivity().status);
clearDatabase();
console.log(
  "after clear:",
  getDatabaseOrNull(),
  checkDatabaseConnectivity().status,
);
