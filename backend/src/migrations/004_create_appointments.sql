-- Appointment requests submitted through the public appointment form.
-- A row represents a request, not a confirmed booking until status is
-- changed to 'confirmed'. Patient contact details are stored here because
-- they are required to follow up on the request; no clinical or sensitive
-- medical history is collected by the form.
CREATE TABLE appointments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT UNIQUE,

  patient_name TEXT NOT NULL CHECK (length(trim(patient_name)) BETWEEN 2 AND 100),
  patient_email TEXT NOT NULL COLLATE NOCASE CHECK (length(trim(patient_email)) BETWEEN 3 AND 254),
  patient_phone TEXT NOT NULL CHECK (length(trim(patient_phone)) BETWEEN 7 AND 25),

  service_id INTEGER REFERENCES services (id) ON DELETE SET NULL,
  doctor_id INTEGER REFERENCES doctors (id) ON DELETE SET NULL,
  -- Snapshot of the slugs the client sent, kept so the request remains
  -- interpretable if the service or doctor is later renamed or removed.
  service_slug TEXT NOT NULL CHECK (length(service_slug) BETWEEN 2 AND 80),
  doctor_slug TEXT NOT NULL CHECK (length(doctor_slug) BETWEEN 2 AND 80),

  preferred_date TEXT NOT NULL CHECK (preferred_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  preferred_time TEXT NOT NULL CHECK (preferred_time GLOB '[0-9][0-9]:[0-9][0-9]'),

  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  notes TEXT NOT NULL DEFAULT '',
  admin_notes TEXT NOT NULL DEFAULT '',

  confirmed_at TEXT,
  completed_at TEXT,
  cancelled_at TEXT,

  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_appointments_status ON appointments (status);
CREATE INDEX idx_appointments_preferred_date ON appointments (preferred_date);
CREATE INDEX idx_appointments_preferred_date_time ON appointments (preferred_date, preferred_time);
CREATE INDEX idx_appointments_service_id ON appointments (service_id);
CREATE INDEX idx_appointments_doctor_id ON appointments (doctor_id);
CREATE INDEX idx_appointments_patient_email ON appointments (patient_email);
CREATE INDEX idx_appointments_created_at ON appointments (created_at);

-- Prevent the same email from holding more than one open request for the
-- same service, doctor, date and time. Cancelled and completed requests are
-- excluded so a patient can rebook the same slot later.
CREATE UNIQUE INDEX idx_appointments_open_slot
  ON appointments (patient_email, service_slug, doctor_slug, preferred_date, preferred_time)
  WHERE status IN ('pending', 'confirmed');
