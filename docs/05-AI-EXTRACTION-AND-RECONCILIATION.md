# 05 — AI Extraction and Reconciliation

This document specifies exactly how uploaded evidence becomes structured financial information, and how the backend reconciles it against the claimed amount. Cross-referenced with `04-API-CONTRACT.md` (persistence endpoints) and `03-DATABASE-DESIGN.md` (transactions table).

## Supported file types and limits (MVP)

| Property | Value |
|----------|-------|
| Supported MIME types | `application/pdf`, `image/jpeg`, `image/jpg`, `image/png` |
| Max file size | 10 MB per file |
| Max files per complaint | no hard limit (demo: 1–3) |

Unsupported/corrupt files: complaint preserved; document marked `failed` with reason (never blocks intake).

## Extraction pipeline stages

1. **Receive document** — backend stores file privately, creates `documents` row with `processing_status=pending`.
2. **Extract text** — PyMuPDF for PDF text; OCR fallback (Tesseract or PaddleOCR, chosen Day 1) for scanned/image PDFs and images.
3. **Chunk by page** — text extracted per page so each fact carries a `source_page`.
4. **LLM structured extraction** — one hosted model behind a provider adapter; prompt asks for structured JSON matching the extraction schema; validate with Pydantic.
5. **Source verification** — every cited `source_excerpt` must be matched against extracted page text. Model-invented citations are rejected/marked needs-review.
6. **Persist** — insert candidate `transactions` rows with `review_status=pending`; set document `processing_status=completed` (or `failed`).
7. **Officer review** — officer confirms/corrects/rejects via `PATCH /officer/transactions/{id}`; audit event written.

## Extraction schema (concrete)

Every candidate transaction returns:

| Field | Type | Required? | Notes |
|-------|------|-----------|-------|
| transaction_date | date (`YYYY-MM-DD`) | YES (nullable if not visible) | null if not legible |
| amount | decimal string | YES | from document |
| currency | ISO 4217 text | YES | default KES |
| payer | text | YES (nullable) | |
| payee | text | YES (nullable) | |
| reference_text | text | YES (nullable) | RTGS/cheque/reference |
| source_page | integer | YES (nullable) | page number |
| source_excerpt | text | YES | verbatim snippet from page |
| extraction_confidence | number 0–1 | YES (nullable) | model confidence |
| warnings | text[] | YES | e.g. ["amount partially legible"] |

Missing values are `null`, never guessed.

### Pydantic schema (example)

```python
from pydantic import BaseModel, Field, confloat
from typing import List, Optional
from datetime import date

class ExtractedTransaction(BaseModel):
    transaction_date: Optional[date]
    amount: str
    currency: str = "KES"
    payer: Optional[str]
    payee: Optional[str]
    reference_text: Optional[str]
    source_page: Optional[int]
    source_excerpt: str
    extraction_confidence: Optional[confloat(ge=0, le=1)]
    warnings: List[str] = []

class ExtractionResult(BaseModel):
    transactions: List[ExtractedTransaction]
```

## Confidence representation

`extraction_confidence` is a decimal 0–1 stored in `transactions.extraction_confidence` (`numeric(3,2)`). Low confidence or missing source → `needs review`, never auto-confirmed. Frontend displays confidence as a percentage and flags low-confidence rows.

## Duplicate extraction prevention

- Duplicate-looking evidence is **flagged for human review**, never silently deduplicated.
- A matching amount alone does **not** prove two receipts represent the same payment.
- Each extraction is tied to a specific `document_id` and `source_page`.

## Retry behavior

- LLM timeout / malformed JSON: mark extraction `failed`/`retryable`; never fake success. Officer can retry via `POST /officer/complaints/{id}/process`.
- OCR failure: retain original for officer inspection; allow manual transaction entry.

## Failure behavior summary

| Failure | Action |
|---------|--------|
| Unsupported/corrupt file | preserve complaint; document `failed` with reason |
| OCR failure | retain original; allow manual transaction entry |
| LLM timeout/malformed JSON | mark failed/retryable; never fake success |
| Low confidence/missing source | needs review; never auto-confirm |
| Duplicate-looking evidence | flag for human review |

## How an officer corrects inaccurate extraction

Officer opens `CaseWorkspace`, reviews each candidate transaction with its source excerpt and confidence, then:

- **Confirm:** `reviewStatus=confirmed` → enters verified total
- **Correct:** `reviewStatus=corrected` + `correctedAmount` → corrected amount enters verified total
- **Reject:** `reviewStatus=rejected` → excluded from verified total

Each mutation writes an audit event. Frontend displays backend reconciliation; it does **not** reimplement financial logic.

## Deterministic reconciliation algorithm

Backend calculates (Python `Decimal` / database `NUMERIC`), never the LLM, never the frontend.

For one currency (e.g. KES):

```
verified_total = SUM(amount WHERE review_status = 'confirmed')
difference = claimed_amount - verified_total
```

- If `claimed_amount` is missing: show documented total only, no difference.
- Negative differences shown as overages, never zero.
- Currencies kept separate; never netted; no invented exchange rates.
- Pending and rejected rows never enter the verified total.

### Concrete example (from MVP spec)

- Claimed amount: KES 850,000
- Confirmed documented payments: KES 300,000 + KES 200,000 + KES 150,000
- Verified total: KES 650,000
- Difference: KES 200,000
- Label: **"not reconciled in currently verified evidence"** — not proof of theft or misconduct

## Evidence classification (explicit distinctions)

| Term | Meaning |
|------|---------|
| Verified evidence | transactions with `review_status='confirmed'`; enter verified total |
| Unmatched evidence | extracted but not yet linked/confirmed |
| Missing evidence | claimed payment with no supporting document |
| Disputed evidence | officer corrected or rejected |
| Unreconciled difference | `claimed_amount - verified_total`; never labeled proven theft/fraud |

## AI boundaries (hard rules)

- AI must **not** determine guilt, invent missing evidence, or calculate the final financial discrepancy.
- AI only advises: extracts candidate facts with source links and confidence.
- The LLM must not calculate totals or decide whether misconduct occurred.
- Financial arithmetic is deterministic backend logic using `Decimal`.

## Persistence contract

Extraction results are persisted as `transactions` rows (see `03-DATABASE-DESIGN.md`). Each row links to `complaint_id` and `document_id`, carries `source_page`/`source_excerpt`, `extraction_confidence`, and `review_status`. The backend recalculates reconciliation on every review mutation and returns the updated summary via `GET /officer/complaints/{id}`.
