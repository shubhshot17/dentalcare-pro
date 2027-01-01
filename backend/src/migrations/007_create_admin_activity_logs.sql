-- Audit trail of admin actions. Rows are append-only: the admin reference is
-- kept nullable with ON DELETE SET NULL so deleting an admin does not erase
-- the history of what they did.
CREATE TABLE admin_activity_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_id INTEGER REFERENCES admins (id) ON DELETE SET NULL,
  action TEXT NOT NULL CHECK (length(trim(action)) BETWEEN 2 AND 100),
  entity_type TEXT CHECK (
    entity_type IS NULL OR entity_type IN (
      'admin', 'doctor', 'service', 'appointment', 'contact_enquiry', 'clinic_setting', 'system'
    )
  ),
  entity_id TEXT,
  summary TEXT NOT NULL DEFAULT '',
  metadata TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(metadata)),
  ip_address TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_admin_activity_logs_admin_id ON admin_activity_logs (admin_id, created_at);
CREATE INDEX idx_admin_activity_logs_entity ON admin_activity_logs (entity_type, entity_id, created_at);
CREATE INDEX idx_admin_activity_logs_created_at ON admin_activity_logs (created_at);
CREATE INDEX idx_admin_activity_logs_action ON admin_activity_logs (action);
