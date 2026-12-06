# 04 — API Contract

This is the authoritative request/response contract. Frontend and backend teams **must** use identical payloads. Cross-referenced with `03-DATABASE-DESIGN.md` (schema), `05-AI-EXTRACTION-AND-RECONCILIATION.md` (extraction persistence), and `./api/openapi.yaml` (machine-readable).

## Base conventions

- **Prefix:** `/api/v1`
- **Content-Type:** `application/json` for JSON endpoints; `multipart/form-data` for file upload
- **Dates/Timestamps:** ISO-8601 UTC strings (`2026-11-28T09:14:00Z`); dates as `YYYY-MM-DD`
- **Money:** strings representing decimal numbers (e.g. `"1450000.00"`), never floats
- **IDs:** UUIDs for internal resources; human-readable `reference` (`ACC-2026-0419`) for public tracking
- **Errors:** standard format below
- **Authentication:** demo-only frontend gate in MVP; no real auth. `Authorization` header reserved for future.

## Standard error format

```json
{
  "error": {
    "code": "validation_error",
    "message": "Human-readable message",
    "details": { "field": "reason" }
  }
}
```

| HTTP status | Meaning |
|-------------|---------|
| 400 | validation error / bad request |
| 404 | resource not found / invalid tracking reference |
| 409 | conflict (e.g. duplicate reference) |
| 413 | file too large |
| 415 | unsupported media type |
| 422 | unprocessable entity (business-rule violation) |
| 500 | server error |
| 503 | AI/provider unavailable |

## Pagination convention

List endpoints accept optional `limit` (default 20, max 100) and `offset` (default 0). Response:

```json
{
  "items": [...],
  "limit": 20,
  "offset": 0,
  "total": 85
}
```

## Validation rules (all endpoints)

- Required fields present and non-empty
- Amounts: valid decimal, non-negative
- Currency: ISO 4217 code, default `KES`
- File types: `application/pdf`, `image/jpeg`, `image/png`, `image/jpg`
- Max file size: 10 MB per file
- UUIDs: valid UUID format
- Tracking references: match `^ACC-\d{4}-\d{4}$`
- No duplicate complaint submissions from identical payload within short window (best effort)

---

## Endpoints

### Health

**GET /health**

Purpose: deployment health check.

Auth: none.

Response (200):
```json
{
  "status": "ok",
  "service": "acc-api",
  "version": "1.0.0-mvp"
}
```

---

### Create complaint

**POST /complaints**

Purpose: citizen submits a complaint and receives a unique reference.

Auth: none (public intake).

Request JSON:
```json
{
  "complainantName": "David Mwangi Kamau",
  "complainantPhone": "+254 712 348 910",
  "complainantEmail": "dmwangi.kamau@example.co.ke",
  "complainantCounty": "Nairobi",
  "advocateName": "Adv. Kelvin Ochieng Otieno",
  "advocateFirm": "Otieno & Associates Advocates",
  "advocateLskNumber": "P.105/12345",
  "disputeCategory": "Withholding Client Funds",
  "incidentDate": "2026-07-14",
  "incidentSummary": "Land sale proceeds withheld...",
  "claimedAmount": "1450000.00",
  "currency": "KES"
}
```

Validation:
- `complainantName`, `advocateName`, `incidentSummary` required
- `advocateLskNumber`, `disputeCategory`, and `incidentDate` are optional for backward compatibility; when supplied, the date must be a valid `YYYY-MM-DD` date
- `advocateLskNumber` is stored as text (not numeric) so leading zeros and formatting are preserved
- `claimedAmount` optional; if present, valid decimal >= 0
- `currency` optional; default `KES`
- phone/email optional but must be valid format if provided

Response (201):
```json
{
  "id": "a1b2c3d4-e5f6-...",
  "reference": "ACC-2026-0419",
  "status": "submitted",
  "createdAt": "2026-11-28T09:14:00Z"
}
```

Errors: 400 validation, 409 duplicate.

Frontend consumer: `SubmitComplaint` shows confirmation + reference; navigates to `/track?id=ACC-2026-0419`.

---

### Retrieve complaint by public tracking reference

**GET /tracking/{reference}**

Purpose: safe public status lookup. Returns only safe fields — no contact details, private evidence, officer notes, or staff identity.

Auth: none.

Path parameter: `reference` (e.g. `ACC-2026-0419`).

Response (200):
```json
{
  "reference": "ACC-2026-0419",
  "status": "investigation",
  "advocateName": "Adv. Kelvin Ochieng Otieno",
  "disputeCategory": "Withholding Client Funds",
  "assignedOfficer": "Grace Wanjiku (Senior State Counsel)",
  "submittedAt": "2026-11-28T09:14:00Z",
  "progress": [
    { "stage": "Submitted", "completed": true },
    { "stage": "Initial Review & Triage", "completed": true },
    { "stage": "Under Investigation", "completed": false, "active": true },
    { "stage": "IHADR Mediation / Tribunal Hearing", "completed": false },
    { "stage": "Resolved / Final Order", "completed": false }
  ],
  "actionRequested": {
    "heading": "Additional Document Requested",
    "message": "Attach your signed retainer or fee agreement to verify agreed legal fee deductions."
  }
}
```

Errors: 404 invalid/not-found reference.

Frontend consumer: `TrackComplaint` renders safe status + progress timeline.

---

### Upload supporting document

**POST /complaints/{id}/documents**

Purpose: attach evidence to a complaint.

Auth: none in MVP (public upload linked to a known complaint id).

Path parameter: `id` (complaint UUID).

Request: `multipart/form-data`
- `file` (required): PDF/JPEG/PNG, max 10 MB

Response (201):
```json
{
  "id": "d1e2f3a4-...",
  "complaintId": "a1b2c3d4-...",
  "originalFilename": "KCB_RTGS_Confirmation_Slip.jpg",
  "mimeType": "image/jpeg",
  "sizeBytes": 655360,
  "processingStatus": "pending",
  "createdAt": "2026-11-28T09:13:00Z"
}
```

Errors: 404 complaint not found, 413 file too large, 415 unsupported type.

Side effects: file stored privately in object storage; document record created with `processing_status=pending`.

Frontend consumer: `SubmitComplaint` / `TrackComplaint` upload flow; `DocumentViewer` lists documents.

---

### List documents attached to a case

**GET /complaints/{id}/documents**

Purpose: list evidence documents for a case (officer workspace).

Auth: officer (demo gate).

Path parameter: `id` (complaint UUID).

Response (200):
```json
{
  "items": [
    {
      "id": "d1e2f3a4-...",
      "originalFilename": "Sale_Agreement_KJD_44812.pdf",
      "mimeType": "application/pdf",
      "sizeBytes": 1887436,
      "processingStatus": "completed",
      "ocrExcerpt": "CLAUSE 4: Completion balance of KES 1,450,000 ...",
      "uploadedAt": "2026-11-28T09:12:00Z"
    }
  ],
  "limit": 20,
  "offset": 0,
  "total": 1
}
```

Note: `ocrExcerpt` included only when processing completed.

Frontend consumer: `DocumentViewer`.

---

### Retrieve document processing status

**GET /documents/{id}**

Purpose: check OCR/extraction status of a single document.

Auth: officer (demo gate).

Path parameter: `id` (document UUID).

Response (200):
```json
{
  "id": "d1e2f3a4-...",
  "processingStatus": "completed",
  "ocrStatus": "completed",
  "ocrExcerpt": "...",
  "extractionMethod": "ocr",
  "validationStatus": "valid",
  "failedReason": null
}
```
Note: `ai_raw_output` (the original LLM output) is stored backend-only and is not returned to the frontend; it preserves the immutable AI output for audit.

Errors: 404 not found.

Frontend consumer: `DocumentViewer` / `CaseWorkspace` evidence tab.

---

### Trigger/retry document processing

**POST /officer/complaints/{id}/process**

Purpose: trigger (or retry) AI extraction for all pending documents on a case.

Auth: officer (demo gate).

Path parameter: `id` (complaint UUID).

Request body: `{}` (empty) or omitted.

Response (200):
```json
{
  "complaintId": "a1b2c3d4-...",
  "status": "processing",
  "documentsQueued": 2
}
```

Errors: 404 not found, 409 already processing, 503 AI provider unavailable.

Side effects: marks documents `processing`, queues extraction, persists candidate transactions as `pending`.

Frontend consumer: `CaseWorkspace` trigger extraction button.

---

### Officer queue

**GET /officer/complaints**

Purpose: list complaints for the officer triage queue.

Auth: officer (demo gate).

Query parameters: `q` (search), `filter` (`all`\|`high`\|`awaiting`), `limit`, `offset`.

Response (200):
```json
{
  "items": [
    {
      "id": "a1b2c3d4-...",
      "reference": "ACC-2026-0419",
      "complainantName": "David Mwangi Kamau",
      "advocateName": "Adv. Kelvin Ochieng Otieno",
      "primaryCategory": "Withholding Client Funds",
      "confidence": 0.94,
      "claimedAmount": "1450000.00",
      "currency": "KES",
      "slaDueAt": "2026-12-06T17:00:00Z",
      "status": "investigation",
      "severity": "HIGH"
    }
  ],
  "limit": 20,
  "offset": 0,
  "total": 2
}
```

Frontend consumer: `Dashboard`, `Complaints`, `Cases` tables.

---

### Retrieve full case details

**GET /officer/complaints/{id}**

Purpose: complete case workspace payload — complaint, documents, transactions, reconciliation, audit events.

Auth: officer (demo gate).

Path parameter: `id` (complaint UUID).

Response (200):
```json
{
  "complaint": {
    "id": "a1b2c3d4-...",
    "reference": "ACC-2026-0419",
    "complainantName": "David Mwangi Kamau",
    "complainantPhone": "+254 712 348 910",
    "advocateName": "Adv. Kelvin Ochieng Otieno",
    "advocateFirm": "Otieno & Associates Advocates",
    "advocateLskNumber": "P.105/12345",
    "disputeCategory": "Withholding Client Funds",
    "incidentDate": "2026-07-14",
    "incidentSummary": "...",
    "claimedAmount": "1450000.00",
    "currency": "KES",
    "status": "investigation",
    "submittedAt": "2026-11-28T09:14:00Z"
  },
  "documents": [ ... ],
  "transactions": [
    {
      "id": "t1...",
      "documentId": "d1...",
      "transactionDate": "2026-07-14",
      "amount": "300000.00",
      "currency": "KES",
      "payer": "Purchaser",
      "payee": "Otieno & Associates Client A/C",
      "referenceText": "FT2619588412",
      "sourcePage": 1,
      "sourceExcerpt": "KCB BANK KENYA | RTGS REF: FT2619588412 ...",
      "extractionConfidence": 0.97,
      "extractionMethod": "ocr",
      "validationStatus": "valid",
      "reviewStatus": "pending"
    }
  ],
  "reconciliation": {
    "claimedAmount": "1450000.00",
    "verifiedTotal": "650000.00",
    "difference": "800000.00",
    "currency": "KES"
  },
  "auditEvents": [ ... ]
}
```

Frontend consumer: `CaseWorkspace`.

---

### Review, accept, reject, or correct a transaction

**PATCH /officer/transactions/{id}**

Purpose: officer confirms, corrects, or rejects an extracted transaction. Writes an audit event.

Auth: officer (demo gate).

Path parameter: `id` (transaction UUID).

Request JSON:
```json
{
  "reviewStatus": "confirmed",
  "correctedAmount": null,
  "note": "Matches RTGS slip"
}
```

Validation:
- `reviewStatus` required: `confirmed` | `corrected` | `rejected`
- `correctedAmount` valid decimal >= 0 when `reviewStatus=corrected`

Response (200):
```json
{
  "id": "t1...",
  "reviewStatus": "confirmed",
  "correctedAmount": null,
  "reviewedBy": "Grace Wanjiku",
  "reviewedAt": "2026-12-02T10:00:00Z",
  "reconciliation": {
    "verifiedTotal": "650000.00",
    "difference": "800000.00"
  }
}
```

Errors: 400 validation, 404 not found.

Side effects: `UPDATE transactions` set review_status/reviewed_by/reviewed_at; `INSERT audit_events` (event_type `transaction.confirmed`/`corrected`/`rejected`); recompute reconciliation.

Frontend consumer: `CaseWorkspace` review controls.

---

### Retrieve audit history

**GET /officer/complaints/{id}/audit**

Purpose: audit timeline for a case.

Auth: officer (demo gate).

Path parameter: `id` (complaint UUID).

Response (200):
```json
{
  "items": [
    {
      "id": "e1...",
      "actorType": "citizen",
      "eventType": "complaint.submitted",
      "createdAt": "2026-11-28T09:14:00Z",
      "details": {}
    },
    {
      "id": "e2...",
      "actorType": "officer",
      "eventType": "transaction.confirmed",
      "createdAt": "2026-12-02T10:00:00Z",
      "details": { "reviewedBy": "Grace Wanjiku" }
    }
  ],
  "limit": 20,
  "offset": 0,
  "total": 2
}
```

Frontend consumer: `CaseWorkspace` notes/timeline tab.

---

## Contract rules (from MVP spec)

- Stable IDs and consistent error shapes
- Validate file type and size on server; do not trust browser MIME alone
- Never return storage credentials or public evidence URLs
- Public tracking excludes contact details, private evidence, officer notes, staff identity
- Reconciliation includes confirmed transactions only; pending/rejected never enter verified total
- Do not net different currencies; no invented exchange rates
- Every review mutation writes an audit event
- Officer area demo-only; frontend-only gate is not production authentication
