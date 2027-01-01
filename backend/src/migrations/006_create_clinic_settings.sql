-- Key/value clinic settings managed from the admin portal.
-- Keys are plain strings; values are stored as JSON so numbers, booleans,
-- arrays (opening hours, phone numbers) and objects all round-trip safely.
CREATE TABLE clinic_settings (
  key TEXT PRIMARY KEY CHECK (length(trim(key)) BETWEEN 1 AND 100),
  value TEXT NOT NULL DEFAULT 'null' CHECK (json_valid(value)),
  updated_by_admin_id INTEGER REFERENCES admins (id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_clinic_settings_updated_at ON clinic_settings (updated_at);
CREATE INDEX idx_clinic_settings_updated_by ON clinic_settings (updated_by_admin_id);

-- Seed the settings the public contact page currently hardcodes.
INSERT INTO clinic_settings (key, value) VALUES
  ('clinic.phone', '"+1 (555) 010-0140"'),
  ('clinic.email', '"hello@example.com"'),
  ('clinic.address', '"123 Example Avenue, Sample City, ST 00000"'),
  ('clinic.opening_hours', '[{"days":"Monday – Friday","hours":"9:00 am – 5:00 pm"},{"days":"Saturday","hours":"9:00 am – 1:00 pm"},{"days":"Sunday","hours":"Closed"}]');
