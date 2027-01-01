-- Clinic dental practitioners.
-- Slugs mirror frontend/src/data/featuredDoctors.ts and are used in URLs and
-- appointment requests.
CREATE TABLE doctors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE CHECK (length(slug) BETWEEN 2 AND 80),
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 2 AND 100),
  image_url TEXT NOT NULL DEFAULT '',
  image_alt TEXT NOT NULL DEFAULT '',
  qualification TEXT NOT NULL DEFAULT '',
  specialization TEXT NOT NULL DEFAULT '',
  introduction TEXT NOT NULL DEFAULT '',
  biography TEXT NOT NULL DEFAULT '',
  clinical_interests TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(clinical_interests)),
  consultation_info TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_doctors_slug ON doctors (slug);
CREATE INDEX idx_doctors_display_order ON doctors (display_order);
CREATE INDEX idx_doctors_is_active ON doctors (is_active);
