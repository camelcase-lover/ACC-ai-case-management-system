# 02 — System Architecture

This document describes the **actual MVP architecture** to be implemented by the three-person team in five days. It is deliberately minimal: one backend API, one database, one object store, one frontend. No microservices, no vector database, no Redis workers, no Kafka.

> **Note:** `architecture.md` is the legacy future-state architecture reference. It describes WhatsApp, Legal RAG, pgvector, Redis workers, and SSO/RBAC — all **deferred** for the MVP. This document (`docs/02-SYSTEM-ARCHITECTURE.md`) is the implementation plan.

## System purpose and boundaries

**Purpose:** A citizen submits a complaint against an advocate with supporting evidence; an ACC officer reviews source-linked payment facts, sees a deterministic reconciliation, and confirms/corrects/rejects extracted records.

**Boundaries (in scope):**
- Web intake (React frontend)
- Officer workspace (React frontend)
- One API service (FastAPI proposed; current Rust crate is a placeholder)
- PostgreSQL database + private object storage (Supabase proposed)
- PDF text extraction with OCR fallback
- One hosted LLM behind a provider adapter for structured extraction
- Decimal-safe backend reconciliation calculations
- Manual officer review and audit events

**Out of scope (MVP):** WhatsApp, vector DB, Legal RAG, classification scoring, SSO/RBAC, notifications, external integrations, Redis/microservices.

## Actors and permissions

| Actor | Permissions |
|-------|-------------|
| Citizen (unauthenticated) | Create complaints; upload documents; look up own case status by public reference (safe fields only) |
| ACC Officer (demo-only gate) | List complaints; open case workspaces; view transactions/reconciliation; confirm/correct/reject transactions; add notes |

**Authentication note (MVP):** Full institutional auth/SSO is deferred (FUT-12). The officer area is demo-only with a frontend-only gate. This is **not** production authentication and must be labeled as such.

## Major frontend modules

```
frontend/src/
  App.jsx                  # entry; renders AppRoutes
  routes/
    AppRoutes.jsx          # all routes, role-aware layouts
    ProtectedRoute.jsx     # empty scaffold (unused in MVP)
  pages/
    PublicLayout.jsx       # citizen shell: header, EN/SW toggle, outlet
    submission/
      SubmitComplaint.jsx  # citizen intake form + evidence upload
      TrackComplaint.jsx   # public reference lookup
    acc-officer/
      OfficerLayout.jsx    # officer shell: nav, outlet
      Dashboard.jsx        # KPI cards + triage queue table
      Complaints.jsx       # complaints list table
      Cases.jsx            # active cases table
      CaseWorkspace.jsx    # single-case investigation (two-column tabs)
  pages/documents/
    DocumentViewer.jsx     # document list + OCR excerpt
    DocumentUpload.jsx     # empty scaffold
    DocumentList.jsx       # empty scaffold
  pages/investigation/
    ai/AISummary.jsx       # case overview + timeline
    InvestigationPanel.jsx # empty scaffold
    InvestigationNotes.jsx # empty scaffold
  pages/results/
    ClassificationResult.jsx # AI category + recommended track
  pages/errors/
    LegalAssistant.jsx     # statutory Q&A seed
    SimilarCases.jsx       # precedent matches
  utils/
    constant.js            # mock data, statuses, categories, KPIs
    validators.js          # EMPTY — to be implemented
    permissions.js         # EMPTY — to be implemented
    formatDate.js          # EMPTY — to be implemented
```

## Backend modules and responsibilities

One API service (proposed FastAPI). Responsibilities:
- Complaint intake and public tracking
- Document upload, storage, processing-status
- Officer queue and case detail
- Document processing trigger/retry
- Transaction review (confirm/correct/reject)
- Reconciliation summary (claim vs. confirmed total)
- Audit event recording

## AI processing module

One hosted LLM behind a provider adapter. Requests structured JSON, validates with a schema (Pydantic proposed). Does **not** calculate totals or decide misconduct. Returns candidate transactions with source page, source excerpt, confidence, and warnings.

## Database and file storage

One PostgreSQL database + private object storage (Supabase proposed). Full schema in `03-DATABASE-DESIGN.md`.

## Communication

- Frontend → Backend: HTTPS JSON over `fetch` (and `multipart/form-data` for file uploads)
- Backend → Database: SQL (via ORM/driver)
- Backend → Object storage: SDK/HTTP
- Backend → LLM provider: HTTPS JSON

## Request and response lifecycles

See Mermaid diagrams below.

---

## Diagram 1 — Overall system architecture

```mermaid
flowchart TB
    subgraph Frontend["Frontend (React + Vite + Tailwind)"]
        CW[Citizen Web Portal]
        OW[Officer Web Portal]
    end

    subgraph API["API Service (FastAPI proposed)"]
        Intake[Complaint Intake]
        Tracking[Public Tracking]
        Docs[Document Upload & Processing]
        Queue[Officer Queue & Case Detail]
        Review[Transaction Review]
        Reconcile[Reconciliation Summary]
        Audit[Audit Events]
    end

    subgraph Storage["Data & File Storage"]
        DB[(PostgreSQL)]
        Obj[Private Object Storage]
    end

    subgraph AI["AI Extraction (hosted LLM + adapter)"]
        OCR[PDF text & OCR (PyMuPDF/Tesseract)]
        Extractor[Structured financial extraction (LLM + Pydantic)]
    end

    CW -->|HTTPS JSON| Intake
    CW -->|HTTPS JSON| Tracking
    OW -->|HTTPS JSON| Queue
    OW -->|HTTPS JSON| Review
    OW -->|HTTPS JSON| Reconcile

    Intake --> DB
    Docs --> Obj
    Docs --> DB
    Docs --> OCR
    Queue --> DB
    Review --> DB
    Reconcile --> DB
    Audit --> DB

    OCR -.->|page text| Extractor
    Extractor -.->|candidate transactions| Review
    Extractor -.->|structured JSON| Docs
```

---

## Diagram 2 — Complaint submission sequence

```mermaid
sequenceDiagram
    participant C as Citizen
    participant F as Frontend (SubmitComplaint)
    participant A as API (POST /complaints)
    participant D as Database
    participant O as Object Storage

    C->>F: fills advocate, narrative, claim, uploads files
    F->>F: client-side validation (required fields, amount)
    F->>A: POST /complaints {complainant, advocate, claimAmount, currency, narrative}
    A->>D: INSERT complaint (status=submitted, unique reference)
    A->>F: 201 {id, reference, status}
    C->>F: uploads evidence files
    F->>A: POST /complaints/{id}/documents (multipart)
    A->>O: store file privately
    A->>D: INSERT document (processing_status=pending)
    A->>F: 201 {documentId, processingStatus}
    F-->>C: show confirmation + tracking reference
```

---

## Diagram 3 — Document upload and AI extraction sequence

```mermaid
sequenceDiagram
    participant O as Officer
    participant F as Frontend (CaseWorkspace)
    participant A as API (POST /process)
    participant E as AI Extractor (LLM adapter)
    participant D as Database
    participant S as Object Storage

    O->>F: open case workspace, trigger extraction
    F->>A: POST /officer/complaints/{id}/process
    A->>D: set document processing_status=processing
    A->>E: send document text + schema
    E-->>A: candidate transactions {date, amount, currency, payer, payee, reference, sourcePage, sourceExcerpt, confidence, warnings}
    A->>D: INSERT transactions (review_status=pending)
    A->>D: UPDATE document processing_status=completed
    A->>F: 200 {transactions, status}
    F-->>O: display extracted transactions with source excerpts
    Note over O: Officer reviews each candidate
    O->>F: confirm / correct / reject transaction
    F->>A: PATCH /officer/transactions/{txId} {reviewStatus, correctedAmount?, note}
    A->>D: UPDATE transaction + INSERT audit_event
    A->>F: 200 {updated transaction}
```

---

## Diagram 4 — Financial reconciliation and officer verification sequence

```mermaid
sequenceDiagram
    participant O as Officer
    participant F as Frontend (CaseWorkspace)
    participant A as API (GET case detail)
    participant D as Database

    O->>F: open case workspace
    F->>A: GET /officer/complaints/{id}
    A->>D: SELECT complaint, documents, transactions, audit_events
    D-->>A: rows
    A->>A: verified_total = SUM(amount WHERE review_status='confirmed')
    A->>A: difference = claim_amount - verified_total
    A->>F: 200 {claimAmount, verifiedTotal, difference, transactions[]}
    F-->>O: display reconciliation summary + ledger
    O->>F: confirm/correct/reject a transaction
    F->>A: PATCH /officer/transactions/{txId}
    A->>D: UPDATE transaction, INSERT audit_event
    A->>A: recompute verified_total + difference
    A->>F: 200 {updated reconciliation}
    F-->>O: refreshed ledger + timeline entry
```

---

## Diagram 5 — Entity relationship diagram

```mermaid
erDiagram
    complaints ||o|{ documents : "has"
    complaints ||o|{ transactions : "has"
    complaints ||o|{ audit_events : "logged"
    documents ||o|{ transactions : "source of"
    audit_events }|..| complaints : "references"
```

### Tables (details in `03-DATABASE-DESIGN.md`)

- `complaints` — the case; unique reference; complainant/contact; advocate/firm; claimed amount; currency; status; timestamps
- `documents` — uploaded evidence; private storage path; MIME type; size; processing status
- `transactions` — extracted candidate payments; document link; amount (NUMERIC); currency; source page/excerpt; confidence; review status
- `audit_events` — immutable log; actor; event type; entity; details JSON; timestamp

---

## Diagram 6 — Frontend-to-backend request lifecycle

```mermaid
flowchart LR
    UI[React Component]
    API[api/client.ts + fetch]
    ENDPT[FastAPI Endpoint]
    VAL[Validation]
    DB[(PostgreSQL)]
    ST[Object Storage]

    UI -->|typed payload| API
    API -->|HTTP request| ENDPT
    ENDPT -->|validate schema| VAL
    VAL -->|write/read| DB
    VAL -->|store file| ST
    DB -->|result| ENDPT
    ENDPT -->|JSON response| API
    API -->|typed response| UI
```
