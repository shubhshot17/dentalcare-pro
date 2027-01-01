import { fileURLToPath } from 'node:url';
import path from 'node:path';
import dotenv from 'dotenv';

const backendRoot = fileURLToPath(new URL('../..', import.meta.url));

// Load backend/.env regardless of the directory the process was started from.
dotenv.config({ path: path.resolve(backendRoot, '.env') });

const port = Number(process.env.PORT ?? 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

const nodeEnv = process.env.NODE_ENV ?? 'development';

// Relative DATABASE_PATH values are resolved against the backend directory,
// so the database location does not depend on the working directory.
const databasePath = path.resolve(
  backendRoot,
  process.env.DATABASE_PATH?.trim() || path.join('data', 'dentalcare.sqlite'),
);

export const config = {
  port,
  nodeEnv,
  databasePath,
};
