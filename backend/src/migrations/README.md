# Database migrations

Every `.sql` file in this directory is a migration. Files are applied in
ascending filename order and are never re-run once recorded in the
`schema_migrations` table.

## Naming

```
NNN_short_description.sql
```

Examples:

```
001_create_appointments.sql
002_create_contact_enquiries.sql
```

- Must start with a number, followed by an underscore and a lowercase
  description.
- Files not matching `NNN_*.sql` are ignored (so this README is skipped).
- Never rename or edit a migration that has already been applied anywhere; add
  a new one instead.

## Writing a migration

- Plain SQL, one or more statements separated by `;`.
- Do **not** wrap the file in `BEGIN`/`COMMIT` — the runner wraps the whole
  migration (including its `schema_migrations` insert) in a single transaction.
- SQLite foreign keys are enforced on every connection, so creating a table
  that references another table requires that table to exist in an earlier
  migration (or earlier in the same file).
- Avoid `PRAGMA journal_mode` inside a migration; journal mode is configured by
  the connection module.

## Running migrations

```powershell
cd backend
npm run db:init        # create the database file and apply pending migrations
npm run db:migrate     # alias for db:init
npm run db:status      # show applied vs pending migrations (read-only)
npm run db:seed        # apply pending migrations, then load demonstration data
npm run db:seed:status # show stored demonstration records (read-only)
```

The server also applies pending migrations on startup.

Demonstration content is not part of migrations: it is loaded by
`npm run db:seed` from `shared/demo-content.mjs` and `src/seeds/demo-data.js`
(see the backend README). `008_add_seed_tracking.sql` only adds the
`is_demo` flags, `DEMO-` reference constraints, and tracking tables that the
seed relies on.

## Rolling back

There is no automatic down-migration. To reset a local database, delete
`backend/data/dentalcare.sqlite` (plus the `-wal` and `-shm` files if present)
and run `npm run db:init` again.
