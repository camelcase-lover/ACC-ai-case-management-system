# ACC AI Case Management System

An AI-assisted complaint intake and evidence-review prototype for the Advocates Complaints Commission (ACC) hackathon.

## Project status

**This repository is a five-day hackathon MVP, not a production ACC system.** The active goal is one complete workflow:

**Citizen complaint → evidence upload → officer case workspace → source-linked transaction extraction → deterministic financial reconciliation → officer verification and audit timeline.**

The differentiator is an evidence-backed money-trail review workflow, not a generic complaint form paired with a chatbot.

> Features in older architecture documents or scaffold folders are not necessarily implemented. A proposed capability is not a working feature.

## Start here

| Document | Purpose |
|---|---|
| [Five-Day MVP Build Specification](./docs/MVP-BUILD-SPEC.md) | **Source of truth for current work:** scope, demo, data model, API contract, extraction rules, screens, five-day plan, and definition of done |
| [Deferred Product Roadmap](./docs/POST-MVP-ROADMAP.md) | Out-of-scope flows and acceptance criteria to preserve the wider vision if the MVP finishes early or work continues |
| [System Architecture](./docs/architecture.md) | Earlier future-state architecture reference; read its status note first |

## Active MVP stack

- **Frontend:** existing React + Vite + Tailwind application in frontend/.
- **Backend:** one API service. The current Rust crate is a minimal scaffold; the MVP specification proposes FastAPI rather than maintaining two backends.
- **Data/storage:** one managed PostgreSQL database and private object storage (Supabase is proposed).
- **Document processing:** PDF text extraction with OCR fallback only where needed.
- **AI:** structured evidence extraction behind one provider adapter, validated by a schema.
- **Financial calculations:** deterministic backend arithmetic using decimal-safe types. The LLM must not calculate totals or decide whether misconduct occurred.

If the team has already made a working infrastructure choice, keep it if switching would threaten delivery; update the specification to match the actual decision.

## Repository structure

- frontend/ — React web application scaffold.
- api/acc-api/ — current Rust API scaffold; not a completed backend.
- whatsapp-bot/ — Node.js scaffold; WhatsApp is deferred from the five-day MVP.
- docs/ — active MVP specification, deferred roadmap, and architecture reference.

## Five-day priority

1. Day 1: freeze scope, select stack, agree API contracts, deploy skeleton.
2. Day 2: complaint submission and private evidence storage.
3. Day 3: officer queue/workspace and extraction integration.
4. Day 4: verified ledger, reconciliation, audit events, deployment.
5. Day 5: feature freeze, end-to-end testing, demo rehearsal, demo-blocking fixes only.

Do not expand scope while any P0 acceptance criterion in the MVP specification is incomplete.

## Demo and data safety

Use synthetic names, contacts, firms, documents, and transaction records only. A difference between a claimed amount and documented payments means **“not reconciled in currently verified evidence”**—not proof that money was stolen or that misconduct occurred.

This is a hackathon prototype. It is not an official ACC service, legal advice, or a production-ready case-management system.
