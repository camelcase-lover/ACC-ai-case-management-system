# 03 — Database Design

This document defines the complete MVP database schema. It is the authoritative source for the backend developer. Cross-referenced with `04-API-CONTRACT.md` (payloads) and `05-AI-EXTRACTION-AND-RECONCILIATION.md` (persistence of extraction results).

## Design principles

- **UUID primary keys** everywhere (`uuid` type, `gen_random_uuid()`).
- **UTC timestamps** (`timestamptz`); all application timestamps stored in UTC.
- **Money in `NUMERIC`/`DECIMAL`**, never `FLOAT`/`REAL`/`DOUBLE PRECISION`.
- **Currency as ISO 4217 code** (`text`, e.g. `KES`); never net different currencies.
- **Private storage paths** in the database; files live in object storage, credentials never exposed to frontend.
- **Referential integrity** via foreign keys with `ON DELETE CASCADE` where appropriate.
- **Minimum viable tables only.** No future-module tables (users, roles, tasks, legal corpus, vectors) without an MVP need.

## Tables

### complaints

Purpose: the case record. One row per complaint.

| Column | Type | Null? | Default | Constraint |
|--------|------|-------|---------|------------|
| id | uuid | NO | gen_random_uuid() | PK |
| reference | text | NO | | UNIQUE, not null |
| complainant_name | text | NO | | |
| complainant_phone | text | YES | | |
| complainant_email | text | YES | | |
| complainant_county | text | YES | | |
| advocate_name | text | NO | | |
| advocate_firm | text | YES | | |
| advocate_lsk_number | text | YES | | preserve leading zeros and formatting |
| dispute_category | text | YES | | complainant-selected category |
| incident_date | date | YES | | date the reported incident occurred |
| incident_summary | text | NO | | |
| claimed_amount | numeric | YES | | |
| currency | text | NO | 'KES' | |
| status | text | NO | 'submitted' | |
| created_at | timestamptz | NO | now() | |
| updated_at | timestamptz | NO | now() | |

Indexes: `reference` (unique), `status`, `created_at`.

Example:
- id: `a1b2c3d4-...`, reference: `ACC-2026-0419`, complainant_name: `David Mwangi Kamau`, advocate_name: `Adv. Kelvin Ochieng Otieno`, claimed_amount: `1450000.00`, currency: `KES`, status: `investigation`.

### documents

Purpose: uploaded evidence files linked to a complaint.

| Column | Type | Null? | Default | Constraint |
|--------|------|-------|---------|------------|
| id | uuid | NO | gen_random_uuid() | PK |
| complaint_id | uuid | NO | | FK → complaints(id) CASCADE |
| original_filename | text | NO | | |
| storage_path | text | NO | | private object storage path |
| mime_type | text | NO | | |
| size_bytes | bigint | NO | | |
| processing_status | text | NO | 'pending' | check: pending/processing/completed/failed |
| ocr_status | text | YES | | check: null/pending/completed/failed |
| created_at | timestamptz | NO | now() | |

Indexes: `complaint_id`, `processing_status`.

Example:
- complaint_id: `...`, original_filename: `KCB_RTGS_Confirmation_Slip.jpg`, storage_path: `complaints/<complaint_id>/docs/<uuid>.jpg`, mime_type: `image/jpeg`, size_bytes: `655360`, processing_status: `completed`, ocr_status: `completed`.

### transactions

Purpose: extracted candidate financial transactions linked to a source document.

| Column | Type | Null? | Default | Constraint |
|--------|------|-------|---------|------------|
| id | uuid | NO | gen_random_uuid() | PK |
| complaint_id | uuid | NO | | FK → complaints(id) CASCADE |
| document_id | uuid | NO | | FK → documents(id) CASCADE |
| transaction_date | date | YES | | |
| amount | numeric | NO | | |
| currency | text | NO | 'KES' | |
| payer | text | YES | | |
| payee | text | YES | | |
| reference_text | text | YES | | |
| source_page | integer | YES | | |
| source_excerpt | text | YES | | |
| extraction_confidence | numeric(3,2) | YES | | check: 0–1 |
| extraction_method | text | YES | | check: null/pdf_text/ocr/llm/manual |
| validation_status | text | YES | | check: null/valid/needs_review/invalid |
| ai_raw_output | jsonb | YES | | original LLM output, immutable |
| review_status | text | NO | 'pending' | check: pending/confirmed/corrected/rejected |
| corrected_amount | numeric | YES | | |
| reviewed_by | text | YES | | |
| reviewed_at | timestamptz | YES | | |
| created_at | timestamptz | NO | now() | |
| updated_at | timestamptz | NO | now() | |

Indexes: `complaint_id`, `document_id`, `review_status`.

Example:
- complaint_id: `...`, document_id: `...`, amount: `300000.00`, currency: `KES`, source_page: `1`, review_status: `pending`.

### audit_events

Purpose: immutable log of submission, upload, processing, and review actions.

| Column | Type | Null? | Default | Constraint |
|--------|------|-------|---------|------------|
| id | uuid | NO | gen_random_uuid() | PK |
| complaint_id | uuid | NO | | FK → complaints(id) CASCADE |
| actor_type | text | NO | | check: citizen/officer/system |
| actor_id | text | YES | | |
| event_type | text | NO | | |
| entity_type | text | YES | | |
| entity_id | uuid | YES | | |
| details | jsonb | YES | '{}' | |
| created_at | timestamptz | NO | now() | |

Indexes: `complaint_id`, `created_at`, `event_type`.

Example:
- complaint_id: `...`, actor_type: `officer`, event_type: `transaction.confirmed`, entity_type: `transaction`, entity_id: `...`, details: `{"reviewed_by": "Grace Wanjiku"}`.

## UUID strategy

Use PostgreSQL `gen_random_uuid()` (requires `pgcrypto` extension, enabled by default on Supabase). Client never generates IDs. All references exposed to the public (`reference`) are human-readable case codes (`ACC-2026-0419`), separate from the internal UUID.

## Timestamp conventions

All `timestamptz` columns default to `now()`. Application sends UTC ISO-8601. Frontend displays localised dates but never stores local time. `updated_at` is set by the application on every update (or a trigger).

## Money representation

All monetary columns use `NUMERIC` (arbitrary precision, exact). The backend performs reconciliation with Python `Decimal`. Frontend displays currency-formatted strings but never performs financial arithmetic.

## Currency handling

`currency` is an ISO 4217 text code, default `KES`. The MVP handles a single currency per complaint; different currencies are never netted and no exchange rates are invented.

## Document metadata and private storage paths

`storage_path` is a private object-storage path (e.g. `complaints/<complaint_id>/docs/<uuid>-<original_filename>`). The backend never returns storage credentials or public evidence URLs to the frontend. Public tracking endpoints exclude document paths and private evidence.

## Case reference generation

Human-readable reference format: `ACC-YYYY-NNNN` (e.g. `ACC-2026-0419`). Generated server-side on complaint creation, guaranteed unique. Stored in `complaints.reference` with a unique constraint.

## Referential integrity

Foreign keys use `ON DELETE CASCADE`: deleting a complaint cascades to its documents, transactions, and audit events. This keeps the graph consistent.

## Data retention considerations

MVP retains all records (no deletion). Future production policy (FUT-15) will define retention/deletion. Synthetic data only; no real complainant data.

## SQL migration

See `database/migrations/001_initial_schema.sql` below.
