# 10 — Testing and Acceptance

This document defines how the team verifies the five-day MVP. Tests are scoped to the MVP only (see `01-PRODUCT-AND-MVP-SCOPE.md`); deferred roadmap features are **not** acceptance criteria.

## Synthetic test data

Use synthetic data only. No real complainant names, phones, emails, firms, or documents.

Demo case:
- Reference: `ACC-2026-0419`
- Claimed amount: KES 850,000
- Confirmed payments: KES 300,000 + KES 200,000 + KES 150,000
- Verified total: KES 650,000
- Difference: KES 200,000 → "not reconciled in currently verified evidence"

## Acceptance criteria (P0)

| ID | Criterion | How to verify |
|----|-----------|---------------|
| MVP-01 | Citizen intake returns a unique reference | Submit valid form → 201 with `reference` matching `^ACC-\d{4}-\d{4}$` |
| MVP-02 | Evidence upload accepted & linked | Upload PDF/JPEG/PNG ≤10MB → 201 document row; `processing_status` tracked |
| MVP-03 | Public tracking safe | `GET /tracking/{reference}` returns safe fields only; no contact/evidence/notes/staff |
| MVP-04 | Officer queue lists complaints | `GET /officer/complaints` returns items with reference, category, claim, status |
| MVP-05 | Case workspace shows all | `GET /officer/complaints/{id}` returns complaint, documents, transactions, reconciliation, audit |
| MVP-06 | Evidence extraction | Uploaded doc produces candidate transactions with date/amount/currency/payer/payee/reference/sourcePage/sourceExcerpt/confidence |
| MVP-07 | Source traceability | Every transaction has `sourcePage` and `sourceExcerpt` matched to page text |
| MVP-08 | Deterministic reconciliation | `verifiedTotal = sum(confirmed)`, `difference = claim - verifiedTotal`; Decimal math |
| MVP-09 | Human verification | Officer can confirm/correct/reject a transaction; audit event written |
| MVP-10 | Audit timeline | Submission/upload/processing/review actions have actor, event type, timestamp |
| MVP-11 | Deployed demo | One working URL; synthetic seeded case; rehearsed E2E flow without developer intervention |

## Test categories

### 1. Contract tests
Verify every endpoint in `./api/openapi.yaml` / `04-API-CONTRACT.md` returns the exact request/response shapes, status codes, and error format.

### 2. API error tests
- Missing required fields → 400
- Invalid/negative amount → 400
- Unsupported currency → 400
- Invalid file type → 415
- Oversized file (>10MB) → 413
- Invalid UUID → 400/404
- Invalid tracking reference → 404
- Unauthorized officer action → demo-only gate (note: not real auth in MVP)
- Duplicate submission → 409 (best effort)
- AI processing failure → 503, never fake success

### 3. Reconciliation tests
- Claim KES 850,000; confirmed 300,000+200,000+150,000 → verifiedTotal 650,000, difference 200,000
- Pending/rejected rows excluded from verifiedTotal
- Missing claim → documented total shown, no difference
- Negative difference shown as overage, never zero
- Different currencies never netted

### 4. Extraction tests
- Every extracted fact has `sourcePage` and `sourceExcerpt` matched to page text
- Model-invented citations rejected/marked needs-review
- Low confidence flagged, never auto-confirmed
- Missing values are `null`, never guessed
- Duplicate-looking evidence flagged, not silently deduplicated

### 5. Frontend tests
- Intake form validates required fields before submit
- Submit → reference shown → navigate to `/track?id=...`
- Tracking lookup renders case or "not found"
- File upload shows name/size; `[OCR VERIFIED]` tag when complete
- Case workspace shows reconciliation; confirm/correct/reject updates ledger
- Loading, empty, error, success states on every screen
- Public tracking leaks no private data

### 6. End-to-end demo
Run the complete flow from a clean browser:
1. Submit complaint + evidence → reference issued
2. Officer opens queue → opens case
3. Extraction runs → transactions with sources shown
4. Reconciliation computed correctly
5. Officer confirms/corrects/rejects → timeline updated
6. Public tracking by reference returns safe status only
7. Deployed URL works without developer intervention

## Failure-state tests

- Upload failure (unsupported/corrupt file): complaint preserved, document marked failed
- Malformed document: officer can inspect, manual transaction entry available
- Model timeout/malformed JSON: extraction marked failed/retryable; never fake success
- Empty states: no cases → "no cases found"; no documents → "no documents"

## AI extraction and reconciliation tests

### Synthetic fixtures (`backend/ai/tests/fixtures/`)

| Fixture | Description |
|---------|-------------|
| `clean_receipt.pdf` | Digital PDF with selectable text, one transaction: KES 300,000, 2026-07-14 |
| `scanned_receipt.jpg` | Scanned image requiring OCR, one transaction: KES 200,000 |
| `multi_transaction.pdf` | Two transactions on one page: KES 150,000 + KES 100,000 |
| `missing_currency.pdf` | Amount present, no currency → `currency = null` + warning |
| `unreadable_amount.pdf` | Amount blurred → `amount = null`, needs review |
| `duplicate_receipt.pdf` | Same amount as another doc → two separate candidate transactions |
| `conflicting_amounts.pdf` | Two amounts on one page → two candidates, officer disambiguates |

### Test scenarios

| # | Scenario | Expected outcome |
|---|----------|------------------|
| 1 | Clean digital PDF receipt | Extraction valid, source-verified, `review_status=pending` |
| 2 | Scanned receipt requiring OCR | OCR path used, transaction extracted |
| 3 | Receipt with multiple transactions | Multiple rows, one per transaction |
| 4 | Receipt with missing currency | `currency=null`, warning, `needs_review` |
| 5 | Receipt with unreadable amount | `amount=null`, `needs_review`, manual entry allowed |
| 6 | Duplicate receipt | Duplicate candidates flagged, not silently deduplicated |
| 7 | Document with conflicting amounts | Multiple candidates, officer resolves |
| 8 | Malformed LLM response | Extraction `failed`/`retryable`, never faked |
| 9 | LLM timeout | Retry up to 2×, then `processing_failed` |
| 10 | Failed OCR | `ocr_status=failed`, manual entry allowed, complaint preserved |
| 11 | Officer correction after extraction | `corrected_amount` stored, audit event written |
| 12 | Reconciliation with verified and disputed transactions | Only confirmed enter `verified_total` |

### Acceptance criteria

- **Unit:** each extractor/service returns the correct shape for each fixture; Pydantic rejects invalid amounts/confidence.
- **Integration:** `orchestrator.run(document_id)` persists transactions with `review_status=pending`; reconciliation matches Decimal math.
- **End-to-end:** officer uploads document → extraction runs → officer confirms/corrects/rejects → reconciliation updates → audit event written → public tracking shows safe status only.
- **AI uncertainty:** every AI result has `extraction_confidence`, `source_page`, `supporting_text`; uncertain transactions are `needs_review`, never auto-confirmed.

## Definition of done (per feature)

A feature is done when:
- It implements its endpoint/screen per `04-API-CONTRACT.md` / `06-FRONTEND-IMPLEMENTATION.md`.
- It has an acceptance test it unlocks (per team rule).
- It handles loading, error, empty, and success states.
- It uses synthetic data only.
- It does not expand MVP scope.

## Test commands (to be defined by team)

- Frontend: `cd frontend && npm run dev` / `npm run build` / `npm run lint`
- Backend: run FastAPI app; hit `/health`; exercise endpoints per contract
- AI: run extraction against fixture documents; verify Pydantic validation and source excerpts

## Do not test (out of MVP scope)

WhatsApp, Legal RAG, vector search, SSO/RBAC, notifications, analytics, external integrations, production security. These are in `POST-MVP-ROADMAP.md` and are explicitly deferred.
