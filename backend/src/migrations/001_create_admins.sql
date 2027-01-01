-- Administrator accounts for the clinic admin portal.
-- Passwords are stored only as password hashes (never plain text).
CREATE TABLE admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 100),
  email TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK (length(trim(email)) BETWEEN 3 AND 254),
  password_hash TEXT NOT NULL CHECK (length(trim(password_hash)) >= 20),
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'manager', 'editor')),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  last_login_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_admins_email ON admins (email);
CREATE INDEX idx_admins_is_active ON admins (is_active);
