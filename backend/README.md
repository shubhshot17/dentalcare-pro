# DentalCare Pro Backend

The backend is an ES module Express API backed by SQLite (`better-sqlite3`). It provides the database and migrations, a modular REST API foundation (versioned routes, controllers, services, validation, centralised responses and error handling), and health/database connectivity endpoints. Business resource endpoints are not implemented yet.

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
npm run db:seed      # optional: demonstration doctors, services, settings and samples
npm run dev
```

`npm run db:init` creates the SQLite file and applies any pending migrations. The server also
applies pending migrations on startup, so a fresh clone works with just `npm run dev`.
`npm run db:seed` is separate on purpose: migrations only create the schema, and demonstration
content is only loaded when you ask for it.

The API listens on `http://localhost:3000` by default; API endpoints are under `/api/v1`.
Configure `PORT`, `NODE_ENV`, `DATABASE_PATH`, and the HTTP settings in `.env` (see `Environment`).

## Environment

| Variable         | Default                  | Description                                                                                           |
| ---------------- | ------------------------ | ----------------------------------------------------------------------------------------------------- |
| `PORT`           | `3000`                   | HTTP port the API listens on.                                                                         |
| `NODE_ENV`       | `development`            | `development`, `test`, or `production`. Controls logging defaults and CORS requirements.              |
| `DATABASE_PATH`  | `data/dentalcare.sqlite` | SQLite file path. Relative paths resolve against `backend/`.                                          |
| `CORS_ORIGINS`   | dev: `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated browser origins allowed to call the API. Explicit origins only (no `*`). **Required in production.** |
| `JSON_BODY_LIMIT`| `100kb`                  | Maximum JSON request body size (Express byte-size syntax: `100kb`, `1mb`, …). Over-limit bodies get `413`. |
| `LOG_LEVEL`      | `info` (dev) / `silent` (test) | `debug`, `info`, `warn`, `error`, or `silent`.                                                 |
| `REQUEST_LOGGING`| `true`                   | Set to `false` to disable per-request log lines (errors are still logged).                            |
| `TRUST_PROXY`    | `1` in production, `false` otherwise | Express `trust proxy` setting (hop count, `false`, `true`, or a subnet). Needed for accurate client IPs and rate limiting behind a reverse proxy. |

Invalid values fail fast at startup with a clear `ConfigError` message (for example a bad `PORT`, an invalid
`CORS_ORIGINS` entry, or a missing `CORS_ORIGINS` in production).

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
npm run db:init     # create the database and apply pending migrations (alias: db:migrate)
npm run db:status   # list applied and pending migrations, connection settings
```

See `src/migrations/README.md` for the full migration conventions. There is no down-migration:
delete `data/dentalcare.sqlite` (and any `-wal` / `-shm` files) and run `npm run db:init` to reset.

The database file, WAL files, and `backend/data/` directory are ignored by git.

### Schema

All tables are created by migrations in `src/migrations/` (never at runtime).

| Migration | Table(s) | Purpose |
| --- | --- | --- |
| `001_create_admins.sql` | `admins` | Admin portal accounts. `password_hash` stores a hash only (bcrypt/argon2 output, never plain text); `email` is case-insensitive unique; `role` is `admin`, `manager`, or `editor`. |
| `002_create_doctors.sql` | `doctors` | Practitioner profiles. `slug` mirrors `frontend/src/data/featuredDoctors.ts`; `clinical_interests` is a JSON array. |
| `003_create_services.sql` | `services`, `service_related_services` | Service content. `slug` mirrors `frontend/src/data/dentalServices.ts`; `icon` stores a Lucide icon **name** (not a component); `process`/`faqs` are JSON. Related services are a self-referencing join table with cascade delete. |
| `004_create_appointments.sql` | `appointments` | Appointment requests. Status is `pending`, `confirmed`, `completed`, or `cancelled`. `service_id`/`doctor_id` are nullable FKs with `ON DELETE SET NULL`; `service_slug`/`doctor_slug` snapshot what the client sent. A partial unique index prevents duplicate open requests for the same patient, slot, service, and doctor, while still allowing rebooking after cancellation. Only contact details needed to follow up are collected. |
| `005_create_contact_enquiries.sql` | `contact_enquiries` | Contact form submissions. Status is `new`, `read`, `replied`, or `archived`. |
| `006_create_clinic_settings.sql` | `clinic_settings` | Key/value settings; values are JSON. Seeds the clinic phone, email, address, and opening hours currently hardcoded on the contact page. |
| `007_create_admin_activity_logs.sql` | `admin_activity_logs` | Append-only audit trail. `admin_id` is `ON DELETE SET NULL` so history survives admin deletion; `entity_type` is a controlled list; `metadata` is JSON. |
| `008_add_seed_tracking.sql` | `clinic_settings_demo`, `seed_runs` | Support for the demonstration seed: `is_demo` flags on `doctors`/`services`/`appointments`/`contact_enquiries`, a unique `reference` on `contact_enquiries` (`DEMO-...` format, also enforced for appointment references), the list of settings the seed manages, and a `seed_runs` history table. |

Conventions used across the schema:

- Primary keys are `INTEGER PRIMARY KEY AUTOINCREMENT` (`id`) except `clinic_settings.key` (natural TEXT key).
- Timestamps (`created_at`, `updated_at`) are TEXT in SQLite `datetime('now')` UTC format. SQLite has no automatic `updated_at` trigger by default; code that updates a row must set `updated_at = datetime('now')`.
- Strings use CHECK constraints for length bounds; status/role/entity columns use `IN (...)` CHECK constraints.
- Every foreign key is enforced (`PRAGMA foreign_keys = ON`) and declares an `ON DELETE` action.
- JSON-typed columns are validated with `json_valid(...)`.
- Indexes cover slugs, statuses, foreign keys, and `created_at` columns used for listing and ordering; see each migration file.

## Demonstration data

`npm run db:seed` loads a small, fictional demonstration dataset. The data is kept separate from
application logic and from the schema:

| Location | Contents |
| --- | --- |
| `shared/demo-content.mjs` | The single source of the six demonstration doctors, ten dental services, and the clinic phone/email/address/opening hours. The frontend (`frontend/src/data/*.ts`) imports the same module, so the site and the database cannot drift apart. |
| `backend/src/seeds/demo-data.js` | Sample-only records the frontend does not have: five sample appointments, four sample contact enquiries, and the demonstration-only clinic settings. |
| `backend/src/seeds/seed.js` | The seeding logic (insert-if-missing, one transaction, `seed_runs` history). |
| `backend/src/scripts/seed.js` | The `db:seed` / `db:seed:status` CLI. |

```powershell
npm run db:seed          # apply pending migrations, then seed demonstration data
npm run db:seed:status   # read-only summary of the demonstration records
npm run db:migrate       # migrations only (same as db:init)
```

What the seed creates:

- 6 demonstration doctors and 10 dental services, with their related-service links.
- 9 managed clinic settings: the 4 `clinic.*` keys from migration 006 plus name, tagline,
  emergency phone, timezone, and a demonstration notice.
- 5 sample appointments (`DEMO-APT-001` … `DEMO-APT-005`) covering `pending`, `confirmed`,
  `completed`, and `cancelled`. Their dates are relative to the day the seed runs, so open
  requests stay in the future.
- 4 sample contact enquiries (`DEMO-CON-001` … `DEMO-CON-004`) covering `new`, `read`,
  `replied`, and `archived`.

Every sample record is clearly demonstration data: `is_demo = 1`, a `DEMO-...` reference
where the table has one, names like `Sample demo Patient A`, emails in the reserved `.example`
domain, phone numbers in the reserved `555-0100`–`555-0199` range, and a `DEMONSTRATION DATA`
note in the free-text fields. The seed never creates patient reviews or real-looking identities.

Safety guarantees:

- **Repeatable.** Each record is matched by its own stable key (doctor/service slug, `DEMO-...`
  reference, or managed setting key). A record that already exists is left exactly as it is, so
  a second run inserts nothing and changes nothing.
- **Never overwrites existing records.** Application-created appointments, contact enquiries, and
  admin accounts are not read or modified. An administrator's edits to a demonstration record
  (status, notes, dates, names, setting values) survive later seed runs.
- **All or nothing.** The seed runs inside one transaction; a failure rolls back every change
  and records the attempt as `failed` in `seed_runs`.

There are no administrator accounts in the seed; create one deliberately when admin
functionality is added.

## API architecture

All API endpoints are versioned under `/api/v1`. Routes, controllers, and services are kept in
separate folders and each layer has one job:

| Folder | Role |
| --- | --- |
| `src/core/` | HTTP status codes (`HttpStatus`), `ApiError` + `ErrorCode`, and the centralised response helpers (`sendSuccess`, `sendNoContent`, `sendError`, `buildErrorBody`). |
| `src/middleware/` | `requestId`, Helmet (`helmet.js`), request logging (`request-logger.js`), JSON body limit (`body-parser.js`), request validation (`validate-request.js`), `not-found.js`, and the centralised `error-handler.js`. |
| `src/validation/` | Form-input validators and the named registry the validation middleware resolves. |
| `src/routes/` | Express routers only. `routes/v1/index.js` is mounted at `/api/v1` and groups resource routers (`health.routes.js`, and future resource routes). |
| `src/controllers/` | Translate HTTP to service calls and send responses through `sendSuccess`; no business logic. |
| `src/services/` | Business logic (`health.service.js`, `database.service.js`). Services never touch `req`/`res`. |
| `src/config/` | Environment parsing (`env.js`) and CORS options (`cors.js`). |
| `src/utils/` | Structured logger (`logger.js`). |
| `src/database/` | Connection, migrations, process-wide handle (`context.js`), and the seed. |

### Request pipeline

Requests flow through, in order: `requestId` → Helmet → CORS → request logger → JSON body parser
(with `JSON_BODY_LIMIT`) → `/api/v1` router → `notFound` → `errorHandler`.

### Response format

Every successful response uses the same envelope:

```json
{ "success": true, "data": { }, "meta": { "requestId": "..." } }
```

Every error uses the same envelope, with a stable machine-readable `code`:

```json
{
  "success": false,
  "error": { "code": "VALIDATION_ERROR", "message": "Please correct the highlighted fields.", "fields": { "email": "..." } },
  "meta": { "requestId": "..." }
}
```

Status codes come from `HttpStatus` (`200`, `201`, `204`, `400`, `404`, `409`, `413`, `415`, `422`,
`429`, `500`, `503`, …). Controllers never hard-code numbers.

### Errors

- Throw `ApiError` (e.g. `ApiError.notFound("Appointment not found")`) for anything a client should
  see; the error handler sends its status, code, message, optional `fields`/`details`.
- Unexpected errors are logged with their stack and returned as a generic `500 INTERNAL_SERVER_ERROR`
  — internals never reach the client. `DatabaseError` becomes `503 SERVICE_UNAVAILABLE`.
- Body-parser errors are mapped centrally: malformed JSON → `400 INVALID_JSON`, over-limit body →
  `413 PAYLOAD_TOO_LARGE`, unsupported encoding/charset → `415 UNSUPPORTED_MEDIA_TYPE`.

### Request validation

Route-level middleware validates input before the controller runs:

```js
import { validate } from "../middleware/validate-request.js";
router.post("/", validate({ body: "contactEnquiry" }), controller.create);
```

Validators live in `src/validation/` and are registered by name in `src/validation/index.js`. Valid
data replaces `request.body`; `query`/`params` results are on `response.locals.validatedQuery` /
`validatedParams` (Express 5 makes those objects read-only). Invalid input returns
`422 VALIDATION_ERROR` with an `error.fields` map.

### Security and logging

- **Helmet** sets security headers and removes `X-Powered-By`. CSP is a strict `default-src 'none'`
  since the API only returns JSON; `Cross-Origin-Resource-Policy` is `cross-origin` so the separate
  frontend origin can read responses.
- **CORS** uses an explicit allowlist from `CORS_ORIGINS`; wildcards are rejected. Requests from
  unlisted origins receive no CORS headers. Credentials are off.
- **Body size** is capped by `JSON_BODY_LIMIT` (default `100kb`).
- **Request logging** emits one structured line per request (`method`, `path`, `status`,
  `durationMs`, `requestId`, `ip`, `userAgent`). Bodies and headers are never logged. In production
  the logger writes JSON lines; the level is `LOG_LEVEL`.
- **`X-Request-Id`**: each request gets an ID (reused from a safe client header, generated
  otherwise), echoed in the response header and `meta.requestId`, and included in logs.

## Endpoints

All endpoints are under `/api/v1`:

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Liveness: `200` with process uptime and a `dependencies.database` summary. |
| `GET` | `/api/v1/health/ready` | Readiness: `200` when the database is reachable, `503` when it is not. |
| `GET` | `/api/v1/health/database` | Database connectivity check: `200` when connected (with migration count and latency), `503` otherwise. |

Unknown routes return a JSON `404 NOT_FOUND` error envelope (unversioned `/api/...` paths and
unsupported versions such as `/api/v2/...` are told to use `/api/v1`). Business resource endpoints
(appointments, contact, doctors, services, admin) are not implemented yet; add them under
`src/routes/v1/index.js` following the layers above.

## Commands

- `npm run dev` — start with Node.js watch mode.
- `npm start` — start the API.
- `npm run db:init` — create the database and apply pending migrations.
- `npm run db:migrate` — same as `db:init` (migration-focused alias).
- `npm run db:status` — show migration and connection status.
- `npm run db:seed` — apply pending migrations and seed demonstration data (idempotent).
- `npm run db:seed:status` — show the demonstration records currently stored (read-only).
- `npm test` — run the backend tests (uses in-memory SQLite, no database file needed).
