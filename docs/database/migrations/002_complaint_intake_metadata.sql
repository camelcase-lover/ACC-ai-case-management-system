-- 002_complaint_intake_metadata.sql
-- Extend complaint intake without rewriting the initial schema.
-- Nullable columns keep existing complaint rows and older clients compatible.

ALTER TABLE complaints
    ADD COLUMN IF NOT EXISTS advocate_lsk_number text,
    ADD COLUMN IF NOT EXISTS dispute_category text,
    ADD COLUMN IF NOT EXISTS incident_date date;

COMMENT ON COLUMN complaints.advocate_lsk_number IS
    'Advocate LSK practising certificate number; text preserves leading zeros and formatting.';
COMMENT ON COLUMN complaints.dispute_category IS
    'Complaint category selected by the complainant at intake.';
COMMENT ON COLUMN complaints.incident_date IS
    'Calendar date on which the reported incident occurred.';
