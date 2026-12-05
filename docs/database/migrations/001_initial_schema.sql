-- 001_initial_schema.sql
-- MVP initial schema for ACC AI Case Management System
-- Run against PostgreSQL (Supabase recommended).
-- Enables pgcrypto for gen_random_uuid().

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- complaints: the case record
CREATE TABLE complaints (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    reference text NOT NULL UNIQUE,
    complainant_name text NOT NULL,
    complainant_phone text,
    complainant_email text,
    complainant_county text,
    advocate_name text NOT NULL,
    advocate_firm text,
    incident_summary text NOT NULL,
    claimed_amount numeric,
    currency text NOT NULL DEFAULT 'KES',
    status text NOT NULL DEFAULT 'submitted',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_complaints_reference ON complaints(reference);
CREATE INDEX idx_complaints_status ON complaints(status);
CREATE INDEX idx_complaints_created_at ON complaints(created_at);

-- documents: uploaded evidence linked to a complaint
CREATE TABLE documents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id uuid NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    original_filename text NOT NULL,
    storage_path text NOT NULL,
    mime_type text NOT NULL,
    size_bytes bigint NOT NULL,
    processing_status text NOT NULL DEFAULT 'pending'
        CHECK (processing_status IN ('pending','processing','completed','failed')),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_documents_complaint_id ON documents(complaint_id);
CREATE INDEX idx_documents_processing_status ON documents(processing_status);

-- transactions: extracted candidate financial transactions
CREATE TABLE transactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id uuid NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    document_id uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    transaction_date date,
    amount numeric NOT NULL,
    currency text NOT NULL DEFAULT 'KES',
    payer text,
    payee text,
    reference_text text,
    source_page integer,
    source_excerpt text,
    extraction_confidence numeric(3,2)
        CHECK (extraction_confidence IS NULL OR (extraction_confidence >= 0 AND extraction_confidence <= 1)),
    review_status text NOT NULL DEFAULT 'pending'
        CHECK (review_status IN ('pending','confirmed','corrected','rejected')),
    corrected_amount numeric,
    reviewed_by text,
    reviewed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_transactions_complaint_id ON transactions(complaint_id);
CREATE INDEX idx_transactions_document_id ON transactions(document_id);
CREATE INDEX idx_transactions_review_status ON transactions(review_status);

-- audit_events: immutable log of submission, upload, processing, review actions
CREATE TABLE audit_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id uuid NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    actor_type text NOT NULL CHECK (actor_type IN ('citizen','officer','system')),
    actor_id text,
    event_type text NOT NULL,
    entity_type text,
    entity_id uuid,
    details jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_events_complaint_id ON audit_events(complaint_id);
CREATE INDEX idx_audit_events_created_at ON audit_events(created_at);
CREATE INDEX idx_audit_events_event_type ON audit_events(event_type);

-- Seed synthetic demo case (for demonstration only — not real data)
INSERT INTO complaints (reference, complainant_name, complainant_phone, complainant_email, complainant_county, advocate_name, advocate_firm, incident_summary, claimed_amount, currency, status)
VALUES (
    'ACC-2026-0419',
    'David Mwangi Kamau',
    '+254 712 348 910',
    'dmwangi.kamau@example.co.ke',
    'Nairobi',
    'Adv. Kelvin Ochieng Otieno',
    'Otieno & Associates Advocates',
    'Land sale proceeds of KES 1,450,000 received via RTGS on 14 July 2026 and withheld by the advocate.',
    1450000.00,
    'KES',
    'investigation'
);
