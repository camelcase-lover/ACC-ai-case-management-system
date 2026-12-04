# ACC AI Case Management System

An AI-assisted complaint intake, triage, and case investigation platform built for Kenya's **Advocates Complaints Commission (ACC)**.

The system streamlines how citizens lodge and track complaints against advocates (via Web and WhatsApp in English and Swahili) while giving ACC officers automated classification, OCR evidence extraction, precedent search, and citation-backed legal research tools.

---

## System Architecture

For detailed component diagrams, data flows, AI pipelines, and security specifications, see **[`architecture.md`](./docs/architecture.md)**:

* **End-to-End Architecture Diagram** across Intake Channels, Rust Core API, AI Intelligence Layer, and Data Infrastructure.
* **Full Frontend & Backend Directory Mapping** (`frontend/`, `api/acc-api/`, `whatsapp-bot/`).
* **Citizen Intake & Officer Investigation Workflows** (OCR, Missing-Info Detection, Legal RAG, and `pgvector` Similar-Case Retrieval).
* **Governance & Guardrails** (RBAC, PII redaction, audit logging, and human-in-the-loop approvals).

---

## Tech Stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Web Frontend** | React (`frontend/`) | Public citizen portal (complaint filing, status tracking, legal FAQ chatbot) & ACC officer investigation workspace. |
| **Core Backend API** | Rust (`api/acc-api/`) | REST API, RBAC/SSO authentication, case lifecycle state machine, webhooks, and audit logging. |
| **Messaging Channel** | Node.js (`whatsapp-bot/`) | Conversational WhatsApp intake, voice/media uploads, and ticket status notifications. |
| **AI Intelligence** | OCR, ASR, LLM + Legal RAG | Document extraction, EN/SW normalization, misconduct classification, missing-info detection, and statutory Q&A. |
| **Data & Queue** | PostgreSQL + `pgvector`, Redis, Object Storage | Relational case records, semantic embeddings for precedent search, async job workers, and encrypted evidence storage. |

---

## Repository Structure

```text
├── README.md              # Project overview and setup guide
├── docs/
│   └── architecture.md    # Detailed system design, diagrams, and workflows
├── api/
│   └── acc-api/           # Rust core API service
├── frontend/              # React web application (Citizen & Officer portals)
└── whatsapp-bot/          # Node.js WhatsApp bot service
```

---

## Development Status & Team Workflow

The repository is currently structured with service scaffolds across all three tiers:

1. **Frontend (`frontend/src/pages/`):** Page components and module folders are scaffolded. Build UI flows against shared mock contracts in `frontend/src/utils/constant.js` while REST endpoints are finalized.
2. **Backend (`api/acc-api/src/main.rs`):** Rust crate initialized (`acc-api`). Implement core REST routes, RBAC middleware, and webhook receivers matching the contracts in `ARCHITECTURE.md`.
3. **WhatsApp Bot (`whatsapp-bot/index.js`):** Node.js entrypoint initialized. Wire webhook verification and forward intake payloads/media to `api/acc-api/`. 
