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
npm run db:seed      # optional: demonstration doctors, services, settings and samples
npm run dev
```

`npm run db:init` creates the SQLite file and applies any pending migrations. The server also
applies pending migrations on startup, so a fresh clone works with just `npm run dev`.
`npm run db:seed` is separate on purpose: migrations only create the schema, and demonstration
content is only loaded when you ask for it.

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

## Endpoints

- `GET /api/health` — returns `{"status":"ok"}` when the API is available.
- `POST /api/appointments` — stores an appointment **request** with status `pending`; returns `201 { data: { id, status } }`. Validates the same rules as the frontend form; `422` with `error.fields` on invalid input, `409` for a duplicate open request.
- `POST /api/contact` — stores a contact enquiry with status `new`; returns `201 { data: { id, status } }`; `422` with `error.fields` on invalid input.

Errors use a JSON response with an `error.message` field (and `error.fields` for validation failures). Unknown routes return HTTP 404; invalid JSON request bodies return HTTP 400.

## Commands

- `npm run dev` — start with Node.js watch mode.
- `npm start` — start the API.
- `npm run db:init` — create the database and apply pending migrations.
- `npm run db:migrate` — same as `db:init` (migration-focused alias).
- `npm run db:status` — show migration and connection status.
- `npm run db:seed` — apply pending migrations and seed demonstration data (idempotent).
- `npm run db:seed:status` — show the demonstration records currently stored (read-only).
- `npm test` — run the backend tests (uses in-memory SQLite, no database file needed).
