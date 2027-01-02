-- Support for the repeatable demonstration data seed (src/seeds/).
--
-- The seed itself is application-side (JavaScript) so it can reuse the shared
-- demonstration content and handle idempotency in one place. This migration
-- only adds the schema it relies on:
--
--   1. `is_demo` flags so demonstration records are identifiable wherever they
--      appear (API responses, admin lists) and can never be mistaken for real
--      clinic data, even after an administrator edits them.
--   2. A `reference` column for contact enquiries (appointments already have
--      one), so the seed can find its own sample enquiries without guessing by
--      email address, name, or date. Values are unique, so a re-run can never
--      create a second copy of the same sample record.
--   3. A `clinic_settings_demo` list of the setting keys the seed manages.
--   4. A `seed_runs` history table for observability.

-- Doctors ---------------------------------------------------------------------
ALTER TABLE doctors
  ADD COLUMN is_demo INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0, 1));

CREATE INDEX idx_doctors_is_demo ON doctors (is_demo);

-- Services --------------------------------------------------------------------
ALTER TABLE services
  ADD COLUMN is_demo INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0, 1));

CREATE INDEX idx_services_is_demo ON services (is_demo);

-- Appointments ----------------------------------------------------------------
-- `reference` already exists for the public-facing booking reference. Sample
-- appointments use the reserved "DEMO-" prefix (see shared/demo-content.mjs),
-- and the partial unique index below guarantees at most one sample row per
-- reference across any status, so re-running the seed is safe even if an
-- administrator cancels or completes a sample appointment.
ALTER TABLE appointments
  ADD COLUMN is_demo INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0, 1));

UPDATE appointments
   SET is_demo = 1
 WHERE reference LIKE 'DEMO-%';

CREATE INDEX idx_appointments_is_demo ON appointments (is_demo);

CREATE UNIQUE INDEX idx_appointments_demo_reference
  ON appointments (reference)
  WHERE reference LIKE 'DEMO-%';

CREATE TRIGGER trg_appointments_demo_reference_format
BEFORE INSERT ON appointments
WHEN NEW.reference LIKE 'DEMO-%' AND length(NEW.reference) BETWEEN 8 AND 24
  AND NEW.reference NOT GLOB 'DEMO-[A-Z0-9]*'
BEGIN
  SELECT RAISE(ABORT, 'appointments.reference: DEMO- references may only contain A-Z, 0-9 and hyphens (8-24 characters)');
END;

CREATE TRIGGER trg_appointments_demo_reference_format_update
BEFORE UPDATE OF reference ON appointments
WHEN NEW.reference LIKE 'DEMO-%' AND length(NEW.reference) BETWEEN 8 AND 24
  AND NEW.reference NOT GLOB 'DEMO-[A-Z0-9]*'
BEGIN
  SELECT RAISE(ABORT, 'appointments.reference: DEMO- references may only contain A-Z, 0-9 and hyphens (8-24 characters)');
END;

-- Contact enquiries -----------------------------------------------------------
ALTER TABLE contact_enquiries
  ADD COLUMN is_demo INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0, 1));

ALTER TABLE contact_enquiries
  ADD COLUMN reference TEXT CHECK (
    reference IS NULL
    OR (length(trim(reference)) BETWEEN 8 AND 24 AND reference GLOB 'DEMO-[A-Z0-9]*')
  );

CREATE INDEX idx_contact_enquiries_is_demo ON contact_enquiries (is_demo);

CREATE UNIQUE INDEX idx_contact_enquiries_reference
  ON contact_enquiries (reference)
  WHERE reference IS NOT NULL;

-- Clinic settings -------------------------------------------------------------
-- `clinic.*` settings already exist (seeded by 006_create_clinic_settings.sql
-- because the contact page depends on them). The demo seed below records those
-- rows and any additional demonstration-only settings (branding, demo notices)
-- in `clinic_settings_demo`.
CREATE TABLE clinic_settings_demo (
  key TEXT NOT NULL REFERENCES clinic_settings (key) ON DELETE CASCADE,
  seeded_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (key)
);

-- Seed history ----------------------------------------------------------------
CREATE TABLE seed_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 100),
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  finished_at TEXT,
  status TEXT NOT NULL DEFAULT 'running'
    CHECK (status IN ('running', 'completed', 'failed')),
  summary TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(summary)),
  error TEXT
);

CREATE INDEX idx_seed_runs_name ON seed_runs (name, started_at);
