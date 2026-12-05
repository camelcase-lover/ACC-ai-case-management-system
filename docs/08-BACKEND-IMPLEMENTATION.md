# 08 — Backend Implementation

This document guides the backend developer. The current `api/acc-api/` Rust crate is a **Hello World placeholder only** (`fn main() { println!("Hello, world!"); }`). It is not an MVP backend.

## Recommended MVP backend: FastAPI (Python)

**Decision:** Use a single Python FastAPI application for the MVP. Do **not** maintain two backends (Rust + FastAPI).

**Reasoning:**
- The Rust crate is only a Hello World scaffold with no routes, DB, or storage. Building a production Rust API, SQL layer, object-storage client, and LLM adapter from scratch in five days is unrealistic for a three-person team.
- FastAPI gives automatic OpenAPI generation (matches `./api/openapi.yaml`), Pydantic validation (matches the extraction schema), async support, and a rich ecosystem (`psycopg`/SQLAlchemy, `supabase-py`, `python-docx`/PyMuPDF).
- One service keeps the five-day scope implementable.

**Decision record:** If the team already has a working equivalent backend, keep it rather than losing time migrating — but update `MVP-BUILD-SPEC.md` to match the actual decision.

## Project structure

```
api/
  acc-api/                 # keep Rust crate as archived placeholder (do not use)
  fastapi-mvp/             # NEW: the MVP backend
    app/
      __init__.py
      main.py              # FastAPI app, routers, exception handlers
      db.py                # database connection/session
      models.py            # SQLAlchemy models (optional) or raw SQL
      schemas.py           # Pydantic request/response schemas
      crud.py              # create/get/update operations
      reconciliation.py    # Decimal-safe reconciliation
      storage.py           # object storage client
      audit.py             # audit event recording
      api/
        documents.py
        transactions.py
      ai/                  # AI extraction pipeline (lean, no separate service)
        __init__.py
        config.py          # LLM/OCR settings (Pydantic BaseSettings)
        orchestrator.py    # runs the 11-stage pipeline per document
        schemas/
          __init__.py
          document.py      # DocumentProcessingRequest/Result, ProcessingStatus
          transaction.py   # ExtractedTransaction, ReviewStatus, ValidationStatus
          extraction.py    # ExtractionResult, ExtractionMetadata, SourceEvidence
        extractors/
          __init__.py
          base.py          # BaseExtractor abstract class
          pdf_extractor.py # Stage 3: PyMuPDF text extraction
          ocr_extractor.py # Stage 4: OCR fallback (Tesseract/PaddleOCR)
          llm_extractor.py # Stage 6: hosted LLM structured extraction
        services/
          __init__.py
          normalization.py # Stage 5: text normalization
          validation.py    # Stages 7-8: Pydantic + source-reference validation
          persistence.py   # Stage 9: DB persistence of transactions
        prompts/
          __init__.py
          transaction_extraction.py  # Stage 6: system + user prompts
        tests/
          fixtures/
          test_pdf_extraction.py
          test_ocr_extraction.py
          test_llm_extractor.py
          test_pipeline.py
    alembic/               # migrations (or run 001_initial_schema.sql directly)
    requirements.txt
    .env
```

## Environment variables

| Variable | Purpose | Example |
|----------|---------|---------|
| `DATABASE_URL` | PostgreSQL connection | `postgresql://user:pass@host:5432/db` |
| `SUPABASE_URL` | object storage URL | |
| `SUPABASE_KEY` | service-role key (backend only) | |
| `LLM_API_KEY` | hosted LLM provider key | |
| `LLM_BASE_URL` | LLM provider endpoint | |
| `API_PORT` | port | `8000` |

**Never expose `SUPABASE_KEY`/service-role credentials to the frontend.** The backend mediates all storage access.

## AI module — interfaces and responsibilities

The `ai/` package is a library called by the API layer, not a separate service. It is invoked by `POST /officer/complaints/{id}/process` through `ai/orchestrator.py`.

| Interface | Responsibility | Called by |
|-----------|---------------|-----------|
| `ai/orchestrator.py` `run(document_id)` | Runs the 11-stage pipeline (intake → validation → persistence) | API `POST /process` |
| `ai/orchestrator.py` `retry(document_id)` | Re-runs extraction for a failed document | API `POST /process` (retry) |
| `ai/extractors/pdf_extractor.py` | Stage 3: PyMuPDF text extraction per page | orchestrator |
| `ai/extractors/ocr_extractor.py` | Stage 4: OCR fallback for scanned/image docs | orchestrator |
| `ai/extractors/llm_extractor.py` | Stage 6: hosted LLM structured extraction | orchestrator |
| `ai/services/normalization.py` | Stage 5: text normalization | orchestrator |
| `ai/services/validation.py` | Stages 7–8: Pydantic validation + source-reference check | orchestrator |
| `ai/services/persistence.py` | Stage 9: insert `transactions` rows (`review_status=pending`) | orchestrator |
| `ai/prompts/transaction_extraction.py` | Stage 6: system + user extraction prompts | `llm_extractor` |
| `ai/config.py` | LLM/OCR settings (Pydantic `BaseSettings`) | all ai modules |

**AI → Backend:** `orchestrator.run(document_id)` persists transactions via `persistence.persist_transactions`; returns `ExtractionResult`.
**Backend → Database:** `documents.processing_status` and `transactions.review_status` track progress.
**Backend → Frontend:** `GET /officer/complaints/{id}` returns `transactions[]` with `review_status`, `extraction_confidence`, `source_page`, `source_excerpt`, `validation_status`; `PATCH /officer/transactions/{id}` handles officer confirm/correct/reject.

## Implementation order

1. Day 1: API skeleton, DB connection/schema, `/health`, `DATABASE_URL`, run migration `001_initial_schema.sql`.
2. Day 2: `POST /complaints`, `POST /complaints/{id}/documents`, private storage, `GET /tracking/{reference}`.
3. Day 3: `GET /officer/complaints`, `GET /officer/complaints/{id}`, `POST /process`, extraction integration, transaction persistence, audit events.
4. Day 4: `PATCH /officer/transactions/{id}`, reconciliation, deployment.
5. Day 5: freeze, E2E testing, demo rehearsal, demo-blocking fixes.

## Endpoint implementation map

| Endpoint | Method | File/function | DB operation |
|----------|--------|---------------|--------------|
| `/health` | GET | `main.py` | none |
| `/complaints` | POST | `crud.create_complaint` | INSERT complaints |
| `/complaints/{id}/documents` | POST | `crud.upload_document` | INSERT documents + store file |
| `/tracking/{reference}` | GET | `crud.get_tracking` | SELECT complaints (safe fields) |
| `/complaints/{id}/documents` | GET | `crud.list_documents` | SELECT documents |
| `/documents/{id}` | GET | `crud.get_document_status` | SELECT documents |
| `/officer/complaints/{id}/process` | POST | `extraction.trigger_processing` | UPDATE documents + INSERT transactions |
| `/officer/complaints` | GET | `crud.list_complaints` | SELECT complaints |
| `/officer/complaints/{id}` | GET | `crud.get_case` | SELECT complaint/documents/transactions/audit + compute reconciliation |
| `/officer/transactions/{id}` | PATCH | `crud.review_transaction` | UPDATE transactions + INSERT audit_events |
| `/officer/complaints/{id}/audit` | GET | `crud.get_audit` | SELECT audit_events |

## Validation

Use Pydantic models matching `04-API-CONTRACT.md`. Validate:
- required fields, non-empty
- amounts: decimal >= 0
- currency: ISO 4217
- file type/size on upload (server-side, not browser MIME alone)
- UUID format
- tracking reference format `^ACC-\d{4}-\d{4}$`

## Storage

- Files written to private object storage (Supabase Storage proposed).
- Backend returns document metadata only — never storage credentials or public evidence URLs.
- `storage_path` stored in `documents.storage_path`.

## Reconciliation

In `reconciliation.py`:
```python
from decimal import Decimal
verified_total = sum(t.amount for t in transactions if t.review_status == 'confirmed')
difference = Decimal(claimed_amount) - verified_total
```
Use `Decimal`/`NUMERIC` throughout. Never float.

## Audit logging

Every review mutation (`PATCH /officer/transactions/{id}`) writes an audit event: actor, event_type (`transaction.confirmed`/`corrected`/`rejected`), entity, details JSON, timestamp.

## Authentication (MVP)

Demo-only frontend gate for `/officer/*`. No real auth. `Authorization` header reserved. Label officer area as demo-only; not production authentication.

## Deployment

One frontend host, one API host, one managed database/storage service (Supabase proposed). No Redis, no Kubernetes, no microservices, no separate AI microservice unless measured need.

## Acceptance criteria (backend)

- `/health` returns 200
- Complaint creation returns unique reference
- Documents stored privately; processing status tracked
- Public tracking returns safe fields only
- Officer queue and case detail return correct shapes
- Reconciliation uses Decimal; only confirmed rows enter verified total
- Review mutations write audit events
- All endpoints match `./api/openapi.yaml` and `04-API-CONTRACT.md`
