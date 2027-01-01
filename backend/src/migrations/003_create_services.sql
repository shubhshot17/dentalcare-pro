-- Dental services offered by the clinic.
-- Slugs mirror frontend/src/data/dentalServices.ts and are used in URLs and
-- appointment requests. `icon` stores a Lucide icon name rather than a
-- component reference so the value is JSON-serialisable.
CREATE TABLE services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE CHECK (length(slug) BETWEEN 2 AND 80),
  title TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 2 AND 120),
  category TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'ShieldCheck',
  hero_image TEXT NOT NULL DEFAULT '',
  hero_image_alt TEXT NOT NULL DEFAULT '',
  introduction TEXT NOT NULL DEFAULT '',
  what_to_expect TEXT NOT NULL DEFAULT '',
  when_to_consider TEXT NOT NULL DEFAULT '',
  process TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(process)),
  faqs TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(faqs)),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_services_slug ON services (slug);
CREATE INDEX idx_services_category ON services (category);
CREATE INDEX idx_services_display_order ON services (display_order);
CREATE INDEX idx_services_is_active ON services (is_active);

-- Many-to-many relation between services for the "related services" list.
-- Keeps the relationship referentially valid instead of storing a JSON slug
-- array on the services row.
CREATE TABLE service_related_services (
  service_id INTEGER NOT NULL REFERENCES services (id) ON DELETE CASCADE,
  related_service_id INTEGER NOT NULL REFERENCES services (id) ON DELETE CASCADE,
  PRIMARY KEY (service_id, related_service_id),
  CHECK (service_id <> related_service_id)
);

CREATE INDEX idx_service_related_services_related ON service_related_services (related_service_id);
