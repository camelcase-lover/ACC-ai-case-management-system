# 09 — Team Execution Plan

Five-day hackathon. Three-person team: frontend, backend, AI. The five-day MVP scope (`01-PRODUCT-AND-MVP-SCOPE.md`) is mandatory; everything in `POST-MVP-ROADMAP.md` is deferred.

## Cross-team rules

- **Agree payloads before frontend/backend proceed independently** (use `04-API-CONTRACT.md` and `./api/openapi.yaml`).
- **No dependency/service without an acceptance test it unlocks.**
- **A scaffold folder is not a requirement.** (Rust crate "Hello world" and whatsapp-bot index are scaffolds; do not treat them as done work.)
- **If P0 is at risk, cut optional work immediately.**
- **Keep known issues visible; never hide failures behind fake success.**
- **Synthetic data only.** No real complainant information or credentials.

## Day-by-day plan

| Day | Shared outcome | Frontend | Backend | AI |
|-----|----------------|----------|---------|----|
| 1 | Freeze scope, choose stack, agree contracts, deploy skeleton | Audit routes/components; map screens to API | API skeleton, DB connection/schema, `/health`, run migration | Prove OCR/model extraction on exact synthetic evidence |
| 2 | Complaint and files persist | Intake form, confirmation, upload integration | `POST /complaints`, document endpoints, private storage | PDF text/OCR pipeline with page text |
| 3 | Officer can inspect a case | Queue and workspace integration | `GET /officer/complaints`, `GET /officer/complaints/{id}`, audit events | Structured extraction, schema validation, source links |
| 4 | Review and reconciliation work | Ledger, source view, review controls, polish | `PATCH /officer/transactions/{id}`, Decimal reconciliation, deployment | Failure handling, confidence, fixture accuracy |
| 5 | Freeze and rehearse | Demo-blocking UI fixes only | Deployment/data fixes | Verify extraction against fixture; no new model features |

## Cut order if behind

1. Optional charts/polish
2. OCR fallback (if demo PDFs have selectable text)
3. Live model extraction → use a clearly labeled deterministic demo fixture

**Keep:** source traceability, human review, correct calculations.

## Role-specific execution notes

### Frontend
- Build screens per `06-FRONTEND-IMPLEMENTATION.md`.
- Consume API per `07-FRONTEND-API-INTEGRATION.md`.
- Use mock data in `constant.js` as demo fallback when `VITE_API_URL` unset.
- Preserve existing working components; add API integration layer.
- Dependencies: backend endpoints (`POST /complaints`, `POST /complaints/{id}/documents`, `GET /tracking/{reference}`, `GET /officer/complaints`, `GET /officer/complaints/{id}`, `PATCH /officer/transactions/{id}`, `GET /officer/complaints/{id}/audit`).

### Backend
- Implement endpoints in the order in `08-BACKEND-IMPLEMENTATION.md`.
- Run migration `database/migrations/001_initial_schema.sql`.
- Validate per Pydantic; Decimal-safe money; server-side file validation.
- Dependencies: database, object storage, LLM provider (for extraction).

### AI
- Build extraction pipeline per `05-AI-EXTRACTION-AND-RECONCILIATION.md`.
- Exposed to backend via a structured JSON function (Pydantic-validated).
- Persistence contract: insert `transactions` rows with `review_status=pending`.
- Dependencies: hosted LLM API key, PyMuPDF, OCR engine.

## Demo sequence (judge-facing)

1. Citizen submits a synthetic complaint + evidence (agreement + payment receipts).
2. System issues a unique reference (`ACC-2026-0419`).
3. Officer opens queue, opens case workspace.
4. Document processing extracts candidate payments linked to source pages/excerpts.
5. Backend shows claim vs. confirmed total vs. difference.
6. Officer confirms/corrects/rejects a transaction; timeline records it.

## Synthetic demo case

- Claimed: KES 850,000
- Confirmed payments: KES 300,000 + KES 200,000 + KES 150,000
- Verified total: KES 650,000
- Difference: KES 200,000 → "not reconciled in currently verified evidence"

## Finished-early checklist (from roadmap)

1. Run complete demo from clean browser.
2. Test upload failure, malformed documents, model timeout, empty states.
3. Independently verify arithmetic and source excerpts.
4. Ensure pending/rejected rows do not enter totals.
5. Verify public tracking privacy.
6. Deploy and rehearse exact judge-facing build.
7. Then choose **one** small deferred feature, assign an owner, define one demonstrable acceptance test. Do not start several roadmap items in parallel.

## What is NOT being built this week (deferred)

WhatsApp, legal chatbot, Legal RAG, vector DB, classification scoring, full Swahili, audio transcription, SSO/RBAC, notifications, external integrations, Redis/microservices, observability, production certification. See `POST-MVP-ROADMAP.md`.
