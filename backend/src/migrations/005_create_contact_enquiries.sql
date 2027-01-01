-- Contact form submissions from the public contact page.
CREATE TABLE contact_enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 2 AND 100),
  email TEXT NOT NULL COLLATE NOCASE CHECK (length(trim(email)) BETWEEN 3 AND 254),
  phone TEXT NOT NULL CHECK (length(trim(phone)) BETWEEN 7 AND 25),
  message TEXT NOT NULL CHECK (length(trim(message)) BETWEEN 10 AND 2000),

  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'read', 'replied', 'archived')),
  handled_by_admin_id INTEGER REFERENCES admins (id) ON DELETE SET NULL,
  handled_at TEXT,

  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_contact_enquiries_status ON contact_enquiries (status, created_at);
CREATE INDEX idx_contact_enquiries_email ON contact_enquiries (email);
CREATE INDEX idx_contact_enquiries_created_at ON contact_enquiries (created_at);
CREATE INDEX idx_contact_enquiries_handled_by ON contact_enquiries (handled_by_admin_id);
