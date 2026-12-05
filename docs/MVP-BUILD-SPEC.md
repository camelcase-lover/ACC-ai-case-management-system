# Five-Day Hackathon MVP — Build Specification

> **ACTIVE SCOPE.** This is the source of truth for the five-day build. Anything not listed as an MVP deliverable is deferred, even if a scaffold or older architecture document mentions it.

## 1. Product and demo story

Build an evidence-led complaint workspace: a citizen submits a complaint and supporting documents; an ACC officer reviews source-linked payment facts, sees a deterministic reconciliation, and confirms/corrects/rejects extracted records.

Demo sequence:
1. Citizen submits a synthetic complaint and uploads an agreement plus payment receipts.
2. System creates a unique reference and stores the complaint and files.
3. Officer opens the queue and case workspace.
4. Document processing extracts candidate payment facts, each linked to its document and page/excerpt.
5. Backend calculates the total of confirmed payments and compares it with the claimed amount.
6. Officer reviews each candidate and the timeline records the decision.

Example synthetic case: claimed amount KES 850,000; three confirmed documented payments of KES 300,000, KES 200,000, and KES 150,000; verified total KES 650,000; difference KES 200,000. Label the difference **“not reconciled in currently verified evidence.”** It is not proof of theft or misconduct.

## 2. MVP deliverables (P0)

| ID | Deliverable | Acceptance test |
|---|---|---|
| MVP-01 | Citizen intake | Required fields validate; successful submission returns a unique reference |
| MVP-02 | Evidence upload | PDF and common image files accepted; stored privately and linked to complaint |
| MVP-03 | Public tracking | Reference lookup returns safe status only; no private notes or evidence |
| MVP-04 | Officer queue | Officer can list complaints and open a case |
| MVP-05 | Case workspace | Complaint, evidence, transactions, reconciliation, and review history are visible |
| MVP-06 | Evidence extraction | Extract date, amount, currency, payer/payee/reference when visible, document, page, excerpt |
| MVP-07 | Source traceability | Every extracted fact links to a source page/excerpt; uncertain fields are marked |
| MVP-08 | Deterministic reconciliation | Decimal-safe arithmetic shows claim, confirmed total, difference, and inputs |
| MVP-09 | Human verification | Officer can confirm, correct, or reject each candidate transaction |
| MVP-10 | Audit timeline | Submission, upload, processing, and review actions have actor/system and timestamp |
| MVP-11 | Deployed demo | One working URL, synthetic seeded case, rehearsed end-to-end flow |

A narrow complete workflow is better than many disconnected screens.

## 3. Explicit boundaries

**Included:** one web intake channel; one officer web workspace; one complaint/case model; private file storage; PDF text extraction with OCR fallback; one hosted LLM behind a small adapter for structured extraction; schema validation; decimal-safe backend calculations; manual officer review; basic status and event history; synthetic demo data.

**Not included in the five-day MVP:** WhatsApp; public legal chatbot; legal RAG or precedent search; vector database; automated fraud, guilt, severity, or misconduct scoring; full Swahili translation; audio transcription; complex SSO/RBAC administration; automated SMS/email/statutory reminders; external bank/M-Pesa/court integrations; Redis, Kubernetes, microservices, or elaborate observability; production certification or real complainant data.

These are deferred, not abandoned.

## 4. Implementation shape

- Frontend: retain existing React + Vite + Tailwind application.
- Backend: one Python FastAPI application is the proposed MVP path. The current Rust crate is only a Hello World scaffold; do not maintain two backends.
- Database/storage: Supabase Postgres and private Storage are proposed. If the team already has a working equivalent, keep it rather than losing time migrating.
- PDF extraction: PyMuPDF. Choose one OCR engine (Tesseract or PaddleOCR) on Day 1 and test it against demo files.
- AI: one hosted model behind a provider adapter; request structured JSON and validate with Pydantic.
- Money: Python Decimal / database NUMERIC, never floating point.
- Deployment: one frontend host, one API host, one managed database/storage service.
- No separate AI microservice or queue for the demo unless a measured need makes it unavoidable.

## 5. Minimal data model

Use UUID IDs and UTC timestamps. Money uses NUMERIC/decimal.

**complaints:** id, unique reference, complainant name/contact (minimum needed), advocate name, firm (nullable), incident summary, claimed amount (nullable), currency (default KES), status, created_at, updated_at.

**documents:** id, complaint_id, original_filename, private storage_path, mime_type, size_bytes, processing_status, created_at.

**transactions:** id, complaint_id, document_id, transaction_date (nullable), amount, currency, payer/payee/reference_text (nullable), source_page (nullable), source_excerpt, extraction_confidence (nullable), review_status (pending/confirmed/corrected/rejected), reviewed_by/reviewed_at, created_at, updated_at.

**audit_events:** id, complaint_id, actor_type (citizen/officer/system), actor_id (nullable), event_type, entity_type/entity_id (nullable), small details JSON, created_at.

Do not create future-module tables without an MVP need.

## 6. Minimal API contract

Prefix: /api/v1. Preserve semantics even if framework syntax differs.

| Method | Path | Purpose |
|---|---|---|
| GET | /health | Deployment health |
| POST | /complaints | Create complaint and return reference |
| POST | /complaints/{id}/documents | Upload evidence |
| GET | /tracking/{reference} | Safe public status |
| GET | /officer/complaints | Officer queue |
| GET | /officer/complaints/{id} | Case, documents, transactions, events |
| POST | /officer/complaints/{id}/process | Trigger/retry extraction |
| PATCH | /officer/transactions/{id} | Confirm, correct, or reject |

Contract rules:
- Stable IDs and consistent error shapes.
- Validate file type and size on the server; do not trust browser MIME alone.
- Never return storage credentials or public evidence URLs.
- Public tracking excludes contact details, private evidence, officer notes, and staff identity data.
- Reconciliation includes confirmed transactions only. Pending and rejected rows never enter the verified total.
- Do not net different currencies or invent exchange rates.
- Every review mutation writes an audit event.
- If full authentication is not ready, clearly label the officer area demo-only and use synthetic data. A frontend-only gate is not production authentication.

## 7. Extraction and calculation rules

For each candidate transaction, return date, amount, currency, payer, payee, reference, source page, source excerpt, confidence, and warnings. Missing values are null, not guessed. A source excerpt must be matched against extracted page text; a model-invented citation is not acceptable.

For one currency:
- verified_total = sum(amount for transactions with review_status = confirmed)
- difference = claimed_amount - verified_total

If claim is missing, show the documented total without a difference. Show negative differences as overages, not zero. Keep currencies separate. A matching amount alone does not prove two receipts represent the same payment.

Failure behavior:
- Unsupported/corrupt file: preserve complaint; mark document failed with reason.
- OCR failure: retain original for officer inspection and allow manual transaction entry.
- LLM timeout/malformed JSON: mark extraction failed/retryable; never fake success.
- Low confidence/missing source: needs review, never auto-confirm.
- Duplicate-looking evidence: flag for human review; do not silently deduplicate.

## 8. Frontend screens

**Citizen:** submission form for advocate/firm, narrative, claimed amount/currency, evidence upload, validation, confirmation/reference; tracking lookup with minimal progress state.

**Officer:** queue with reference, advocate/firm, submission date, status, processing attention; case workspace with summary, evidence list, transaction ledger, reconciliation, source excerpt/page, review controls, and timeline.

Every screen needs loading, empty, error, and success states. Frontend displays backend calculations; it does not reimplement financial logic.

## 9. Five-day execution plan

| Day | Shared outcome | Frontend | Backend | AI |
|---|---|---|---|---|
| 1 | Freeze scope, choose stack, agree contracts, deploy skeleton | Audit routes/components and map screens | API skeleton, DB connection/schema | Prove OCR/model extraction on exact synthetic evidence |
| 2 | Complaint and files persist | Intake, confirmation, upload integration | Complaint/document endpoints and private storage | PDF text/OCR pipeline with page text |
| 3 | Officer can inspect a case | Queue and workspace integration | Detail/queue endpoints, transaction persistence, audit events | Structured extraction, schema validation, source links |
| 4 | Review and reconciliation work | Ledger, source view, review controls, responsive polish | Decimal reconciliation, review endpoint, deployment | Failure handling, confidence, fixture accuracy |
| 5 | Freeze and rehearse | Demo-blocking UI fixes only | Deployment/data fixes | Verify extraction against fixture; no new model features |

**Cut order if behind:** optional charts/polish; OCR fallback if demo PDFs have selectable text; live model extraction in favor of a clearly labeled deterministic demo fixture. Keep source traceability, human review, and correct calculations.

## 10. Definition of done

A clean browser session can complete the demo without developer intervention; reference is issued; files persist privately; officer opens case; every displayed payment has a source; only confirmed rows affect totals; arithmetic matches inputs; officer can confirm/correct/reject; action appears in timeline; public tracking leaks no private data; deployment uses synthetic data and labels itself a prototype.

## 11. Team rules

- This document controls five-day scope.
- Agree payloads before frontend/backend proceed independently.
- No dependency/service without an acceptance test it unlocks.
- A scaffold folder is not a requirement.
- If P0 is at risk, cut optional work immediately.
- Keep known issues visible; never hide failures behind fake success.
