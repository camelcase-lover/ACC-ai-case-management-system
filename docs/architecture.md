# System Architecture — ACC AI Case Management System

> **STATUS NOTE — FUTURE-STATE REFERENCE, NOT THE FIVE-DAY BUILD PLAN**
>
> This document preserves the broader product architecture and includes capabilities **not currently in scope** for the five-day hackathon MVP. Some components below are proposals, not implemented services. The active implementation contract is [`MVP-BUILD-SPEC.md`](./MVP-BUILD-SPEC.md); deferred flows and acceptance criteria are in [`POST-MVP-ROADMAP.md`](./POST-MVP-ROADMAP.md).
>
> Do not build the full architecture below during the hackathon. WhatsApp, legal RAG, vector search, Redis/workers, SSO/RBAC administration, statutory deadline automation, and the wider AI suite are deferred. The MVP is one web intake-to-officer evidence reconciliation workflow.
>
> This repository is a prototype, not an official ACC service. Use synthetic data only.
>
> ---

## 1. System Overview & Problem Context

The **ACC AI Case Management System** is a dual-channel public complaint intake, triage, and investigation platform built for Kenya's **Advocates Complaints Commission (ACC)**.

### Core Objectives
* **Accessible Multi-Channel Intake:** Allow citizens to lodge complaints against advocates and check case progress in **English or Swahili** via either a responsive web portal or a conversational WhatsApp bot.
* **Automated Triage & Completeness Checks:** Use AI to classify incoming complaints by misconduct category and severity, extract text from uploaded evidence (OCR/transcription), and flag missing information before a file stalls in review.
* **AI-Assisted Officer Investigation:** Equip ACC officers and investigators with automated case summaries, similar-case precedent retrieval, and a citation-grounded Legal RAG assistant anchored in the *Advocates Act* and ACC regulations.
* **Auditability & Statutory Deadlines:** Maintain immutable audit logs for every status transition and document view while automating SLA and statutory deadline reminders.

---

## 2. End-to-End Architecture

```mermaid
flowchart TB
    subgraph Intake["1. Intake & User Channels"]
        CitizenWeb["Citizen Web Portal<br/>(frontend/ - React)"]
        WhatsApp["WhatsApp Bot<br/>(whatsapp-bot/ - Node.js)"]
        OfficerWeb["ACC Officer & Admin Portal<br/>(frontend/ - React)"]
    end

    subgraph CoreAPI["2. Core Backend & Domain Logic (api/acc-api/ - Rust)"]
        Gateway["REST API Gateway & Webhook Handler"]
        Auth["Auth, SSO & RBAC Middleware"]
        CaseSvc["Complaint & Case Management"]
        InvSvc["Investigation & Evidence Service"]
        CommSvc["Notifications & Statutory Deadlines"]
        AuditSvc["Audit Trail & Reporting"]
    end

    subgraph AILayer["3. AI Intelligence Layer"]
        OCR["Document OCR & Audio Transcription"]
        Classifier["Complaint Classifier & Severity Scorer"]
        MissingInfo["Missing-Info Detector"]
        Summarizer["Case Summarizer & Timeline Builder"]
        LegalRAG["Legal RAG Assistant<br/>(Advocates Act & ACC Rules)"]
        SimSearch["Similar-Case Vector Retrieval"]
        LangProc["EN/SW Translation & Normalization"]
    end

    subgraph DataInfra["4. Data & Async Infrastructure"]
        Postgres[("PostgreSQL + pgvector<br/>(Relational Data & Embeddings)")]
        ObjStore[("Object Storage<br/>(PDFs, Images, Audio)")]
        Redis[("Redis & Background Workers<br/>(Async Jobs & SLA Alerts)")]
    end

    CitizenWeb -->|HTTPS / JSON| Gateway
    OfficerWeb -->|HTTPS / JSON| Gateway
    WhatsApp -->|Webhooks| Gateway

    Gateway --> Auth
    Auth --> CaseSvc
    Auth --> InvSvc
    Auth --> CommSvc
    Auth --> AuditSvc

    CaseSvc --> Postgres
    InvSvc --> Postgres
    InvSvc --> ObjStore
    AuditSvc --> Postgres
    CommSvc --> Redis

    CaseSvc -->|Enqueue Async Tasks| Redis
    Redis --> OCR
    Redis --> Classifier
    Redis --> MissingInfo
    Redis --> Summarizer
    Redis --> LangProc

    InvSvc <-->|Query| LegalRAG
    InvSvc <-->|Query| SimSearch
    LegalRAG <--> Postgres
    SimSearch <--> Postgres
    OCR --> ObjStore
```

---

## 3. Repository & Directory Blueprint

```text
acc/
├── README.md                  # Project overview & quick-start guide
├── ARCHITECTURE.md            # System architecture & technical specifications (this file)
├── api/
│   └── acc-api/               # Rust backend service
│       ├── Cargo.toml
│       └── src/
│           └── main.rs        # API entrypoint, routing, middleware, domain modules
├── whatsapp-bot/              # Node.js WhatsApp intake & tracking channel
│   ├── package.json
│   └── index.js               # Webhook listener, conversational flows, media forwarding
└── frontend/                  # React web application (Citizen + Officer + Admin UI)
    └── src/
        ├── utils/
        │   └── constant.js    # API endpoints, role enums, status constants, mock contracts
        └── pages/
            ├── PublicLayout/          # Public wrapper, navigation, footer
            ├── language/              # LanguageSwitcher.jsx (EN / SW toggle)
            ├── submission/            # SubmitComplaint.jsx, TrackComplaint.jsx
            ├── education-chatbot/     # Chatbot.jsx (citizen legal rights Q&A)
            ├── auth/                  # auth-sso.jsx (login & SSO callback)
            ├── routes/                # AppRoutes.jsx, ProtectedRoute.jsx (RBAC guards)
            ├── acc-officer/           # Dashboard.jsx, Complaints.jsx, Cases.jsx, CaseWorkspace.jsx, Tasks.jsx
            ├── investigation/         # InvestigationPanel.jsx, InvestigationNotes.jsx, ai/AISummary.jsx
            ├── results/               # ClassificationResult.jsx (AI category, severity, missing info)
            ├── documents/             # DocumentList.jsx, DocumentUpload.jsx, DocumentViewer.jsx
            ├── statistics/            # CasesChart.jsx, RecentCases.jsx
            ├── administration/        # Admin.jsx (user/role management & system settings)
            ├── errors/                # LegalAssistant.jsx, SimilarCases.jsx (see note below)
            └── notfound/              # Notfound.jsx
```

> **Directory Note (`frontend/src/pages/errors/`):** `LegalAssistant.jsx` and `SimilarCases.jsx` were initially scaffolded inside `pages/errors/`. They are core investigation AI components and should be imported into `CaseWorkspace.jsx` / `InvestigationPanel.jsx` (or relocated to `pages/investigation/ai/` when wiring routes).

---

## 4. Component Responsibilities

### 4.1 Frontend (`frontend/` — React)
Split into two role-isolated experiences governed by `AppRoutes.jsx` and `ProtectedRoute.jsx`:

| Module | Key Components | Responsibilities |
| :--- | :--- | :--- |
| **Public Citizen Portal** | `PublicLayout`, `SubmitComplaint`, `TrackComplaint`, `Chatbot`, `LanguageSwitcher` | Multi-step complaint submission with file/audio attachments, real-time missing-info prompts, ticket status lookup, citizen legal-rights chatbot, and English/Swahili localization. |
| **Officer Triage & Workspace** | `Dashboard`, `Complaints`, `Cases`, `CaseWorkspace`, `Tasks` | KPI overview, incoming complaint queue, active case list, unified single-case investigation screen (`CaseWorkspace`), and statutory deadline/task tracking. |
| **AI & Investigation Suite** | `InvestigationPanel`, `InvestigationNotes`, `AISummary`, `ClassificationResult`, `LegalAssistant`, `SimilarCases` | Displays AI misconduct classification, confidence scores, missing-document alerts, auto-generated case briefs, precedent matches, and interactive Legal RAG queries. |
| **Evidence Management** | `DocumentList`, `DocumentUpload`, `DocumentViewer` | Secure evidence upload, metadata tagging, and inline preview of PDFs, images, and audio transcripts. |
| **Admin & Analytics** | `Admin`, `CasesChart`, `RecentCases` | Role provisioning, audit log inspection, and case volume/turnaround analytics. |

### 4.2 Core Backend (`api/acc-api/` — Rust)
* **REST API & Webhook Gateway:** Serves JSON endpoints for the React client and ingests signed webhooks from `whatsapp-bot/`.
* **Auth & RBAC:** Authenticates staff via SSO/JWT and enforces strict role boundaries (`Citizen`, `ACC Officer`, `Investigator`, `Admin`).
* **Complaint & Case Lifecycle:** Manages state transitions (`Submitted` $\rightarrow$ `Triage` $\rightarrow$ `Incomplete / Awaiting Info` $\rightarrow$ `Under Investigation` $\rightarrow$ `Hearing / Mediation` $\rightarrow$ `Resolved / Closed`).
* **Communication & Deadlines:** Dispatches SMS/email/WhatsApp status updates and schedules statutory response reminders via Redis workers.

### 4.3 WhatsApp Bot (`whatsapp-bot/` — Node.js)
* Provides a guided conversational state machine for citizens without desktop access.
* Accepts text descriptions, photos of receipts/agreements, PDFs, and voice notes, forwarding media payloads to `api/acc-api/` for storage and transcription.
* Handles ticket status lookups and answers general procedural questions via the citizen education endpoint.

---

## 5. Core End-to-End Workflows

### Workflow A: Citizen Complaint Intake (Web & WhatsApp)
1. **Language & Intake Start:** Citizen selects **English** or **Swahili** on `SubmitComplaint.jsx` or initiates a session in WhatsApp.
2. **Narrative & Evidence Submission:** Citizen enters advocate details, incident chronology, and uploads supporting files (retainer agreements, M-Pesa/bank receipts, court filings, or voice notes).
3. **Instant AI Completeness Check:** Backend triggers **Missing-Info Detection** to verify required elements (advocate name/firm, approximate dates, nature of dispute, proof of engagement). If critical items are missing, the UI immediately prompts the citizen before finalizing.
4. **Ticket Issuance & Async Processing:** System generates a unique reference number (e.g., `ACC-2026-XXXXX`), stores raw files in Object Storage, and enqueues background jobs for OCR, transcription, classification, and embedding generation.
5. **Status Tracking:** Citizen tracks progress anytime via `TrackComplaint.jsx` or WhatsApp using their ticket ID.

### Workflow B: Officer Triage & AI-Assisted Investigation
1. **Queue Triage:** Officer opens `Dashboard.jsx` / `Complaints.jsx` to review newly classified complaints ranked by severity and SLA urgency.
2. **Unified Case Workspace:** Opening a record loads `CaseWorkspace.jsx`, aggregating:
   * `ClassificationResult.jsx`: Predicted misconduct category (e.g., *withholding client funds*, *professional negligence*, *failure to account*), confidence score, and flagged gaps.
   * `AISummary.jsx`: Structured chronological brief and extracted entities (parties, amounts, dates).
   * `DocumentViewer.jsx`: Original evidence side-by-side with OCR-extracted text.
   * `SimilarCases.jsx`: Top-$k$ historical ACC cases retrieved via `pgvector` cosine similarity to guide consistent recommendations.
   * `LegalAssistant.jsx`: Interactive RAG chat grounded strictly in statutory provisions with inline citations.
3. **Human-in-the-Loop Action:** Officer records findings in `InvestigationNotes.jsx`, assigns follow-up `Tasks.jsx`, and approves formal notices or status updates.

---

## 6. Data, AI & Governance Specifications

### 6.1 Storage & Async Infrastructure
* **PostgreSQL + `pgvector`:**
  * Relational tables: `users`, `roles`, `complaints`, `cases`, `evidence_documents`, `investigation_notes`, `tasks`, `audit_logs`.
  * Vector tables: `legal_corpus_embeddings` (statutes/rules chunked with metadata citations) and `case_embeddings` (anonymized case summaries for precedent search).
* **Object Storage:** Stores encrypted, immutable raw evidence files keyed by `case_id` and `document_uuid`.
* **Redis + Background Workers:** Executes decoupled pipelines (OCR, Whisper/speech-to-text, LLM summarization, vector indexing) and triggers statutory deadline alerts without blocking API requests.

### 6.2 Security, Privacy & AI Guardrails
* **PII Masking:** Personal identifiers (national IDs, phone numbers, bank account numbers) are redacted or tokenized prior to external LLM inference where full identity is unnecessary.
* **Citation-Grounded RAG:** `LegalAssistant` returns source section references alongside every answer and abstains when statutory backing is absent.
* **Human-in-the-Loop Enforcement:** AI modules strictly advise, classify, and summarize; no legal determination, dismissal, or external notice is issued without explicit ACC officer authorization recorded in `audit_logs`.
