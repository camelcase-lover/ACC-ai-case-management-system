-- Your SQL goes here
CREATE TYPE complaint_status AS ENUM('draft', 'submitted', 'under_review', 'additional_information_requested', 'investigation', 'resolved', 'closed');
CREATE TABLE complaints(
  complaint_id UUID PRIMARY KEY DEFAULT uuidv7(),
  user_id UUID NOT NULL,
  case_reference VARCHAR(100) NOT NULL UNIQUE,
  complainant_name VARCHAR(255) NOT NULL,
  complainant_phone VARCHAR(13) NOT NULL,
  complainant_email VARCHAR(50) NOT NULL,
  incident_county VARCHAR(20),
  advocate_name VARCHAR(255) NOT NULL,
  law_firm VARCHAR(255),
  lsk_practising_number VARCHAR(100),
  date_of_incident DATE NOT NULL,
  disputed_amount NUMERIC(12, 2),
  currency CHAR(3) NOT NULL DEFAULT 'KES',
  description TEXT NOT NULL,
  status complaint_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT fk_complaints_user_id
  FOREIGN KEY (user_id)
  REFERENCES users(user_id)
  ON DELETE CASCADE
);

CREATE TABLE complaint_documents(
  id UUID PRIMARY KEY DEFAULT uuidv7(),
  complaint_id UUID NOT NULL,
  object_key TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT fk_documents_complaint_id
  FOREIGN KEY (complaint_id)
  REFERENCES complaints(complaint_id)
  ON DELETE CASCADE
);

CREATE TABLE complaint_ai_analyses(
  id UUID PRIMARY KEY DEFAULT uuidv7(),
  complaint_id UUID NOT NULL,
  task_type VARCHAR(50) NOT NULL,
  model VARCHAR(10) NOT NULL DEFAULT 'Acc1.1-4B',
  results JSONB,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT fk_complaint_ai_analyses_id
  FOREIGN KEY (complaint_id)
  REFERENCES complaints(complaint_id)
  ON DELETE CASCADE
);

