# DentalCare Pro Backend

The backend is an ES module Express API backed by SQLite (`better-sqlite3`). Appointment and
admin functionality are not part of this foundation; it provides the database, migrations, and
health endpoint only.

## Requirements

- Node.js 22.18 or newer
- npm

## Setup

From the repository root:

```powershell
cd backend
npm install
Copy-Item .env.example .env
npm run db:init
npm run dev
```

`npm run db:init` creates the SQLite file and applies any pending migrations. The server also
applies pending migrations on startup, so a fresh clone works with just `npm run dev`.

The API listens on `http://localhost:3000` by default. Configure `PORT`, `NODE_ENV`, and
`DATABASE_PATH` in `.env`. Development mode logs each completed request.

## Environment

| Variable        | Default                  | Description                                                                                           |
| --------------- | ------------------------ | ----------------------------------------------------------------------------------------------------- |
| `PORT`          | `3000`                   | HTTP port the API listens on.                                                                         |
| `NODE_ENV`      | `development`            | Set to `production` to silence request logging.                                                       |
| `DATABASE_PATH` | `data/dentalcare.sqlite` | SQLite file path. Relative paths resolve against `backend/`. Use `:memory:` for a throwaway database. |

## Database

SQLite is configured centrally in `src/database/connection.js`. Every connection enables:

| Setting        | Value                                       |
| -------------- | ------------------------------------------- |
| `foreign_keys` | `ON` — foreign key constraints are enforced |
| `journal_mode` | `WAL` (file databases only)                 |
| `busy_timeout` | `5000` ms                                   |
| `synchronous`  | `NORMAL`                                    |
| `temp_store`   | `MEMORY`                                    |

The database directory is created automatically. Database errors are wrapped in `DatabaseError`
(`src/database/errors.js`) with codes such as `DATABASE_OPEN_ERROR`, `DATABASE_DIRECTORY_ERROR`,
and `MIGRATION_FAILED`; startup exits with a clear message if the database cannot be opened.

### Migrations

Migrations are plain `.sql` files in `src/migrations/`, named `NNN_description.sql` (for example
`001_create_appointments.sql`). They run in filename order, each inside a transaction together
with its `schema_migrations` entry, and are never re-run.

```powershell
npm run db:init     # create the database and apply pending migrations
npm run db:status   # list applied and pending migrations, connection settings
```

See `src/migrations/README.md` for the full migration conventions. There is no down-migration:
delete `data/dentalcare.sqlite` (and any `-wal` / `-shm` files) and run `npm run db:init` to reset.

The database file, WAL files, and `backend/data/` directory are ignored by git.

## Endpoints

- `GET /api/health` — returns `{"status":"ok"}` when the API is available.

Errors use a JSON response with an `error.message` field. Unknown routes return HTTP 404; invalid
JSON request bodies return HTTP 400.

## Commands

- `npm run dev` — start with Node.js watch mode.
- `npm start` — start the API.
- `npm run db:init` — create the database and apply pending migrations.
- `npm run db:status` — show migration and connection status.
- `npm test` — run the backend tests (uses in-memory SQLite, no database file needed).
