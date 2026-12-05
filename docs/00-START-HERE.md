# 00 — Start Here

Welcome to the ACC AI Case Management System. This document is the single entry point for anyone joining the project. Read it first, then follow the links to the document that matches your role.

## What this project does

The ACC AI Case Management System is a **five-day hackathon MVP** for Kenya's Advocates Complaints Commission (ACC). It demonstrates one complete, evidence-led workflow:

**Citizen complaint → evidence upload → officer case workspace → source-linked transaction extraction → deterministic financial reconciliation → officer verification → audit timeline.**

It is **not** a production ACC system. It is a hackathon prototype using synthetic data only. It is not legal advice, not an official ACC service, and not production-ready.

## What is being built in five days (TRACK A — mandatory MVP)

1. Citizen complaint submission (advocate/firm, narrative, claimed amount, evidence upload).
2. Private evidence storage and document processing (PDF text extraction with OCR fallback).
3. Public case tracking by unique reference (privacy-safe status only).
4. Officer complaint queue.
5. Officer single-case workspace with extracted transactions and reconciliation.
6. AI-assisted structured financial extraction from evidence.
7. Deterministic financial reconciliation (verified total vs. claimed amount).
8. Human officer verification (confirm / correct / reject each extracted transaction).
9. Audit timeline of submission, upload, processing, and review actions.

## What is explicitly NOT being built (TRACK B — deferred)

Everything in `POST-MVP-ROADMAP.md` is deferred, including:

- WhatsApp intake and status lookup
- Guided complaint completeness assessment
- Multi-document financial matching
- Advocate/firm repeat-pattern investigation
- Investigation tasks, assignments, collaboration
- English/Swahili localization
- Audio/voice transcription
- AI complaint classification and triage
- Legal research assistant / similar-case retrieval
- Notifications and deadline reminders
- Institutional authentication and granular RBAC
- Analytics and reporting
- External payment/court/government integrations
- Production security, monitoring, governance

These remain documented for future development only. Finishing the MVP early does **not** mean implementing every roadmap item. The team first stabilizes, tests, and polishes the MVP.

## Which document each team member reads first

| Role | Read first | Then |
|------|-----------|------|
| **Frontend developer** | `06-FRONTEND-IMPLEMENTATION.md` | `07-FRONTEND-API-INTEGRATION.md`, `04-API-CONTRACT.md` |
| **Backend developer** | `08-BACKEND-IMPLEMENTATION.md` | `03-DATABASE-DESIGN.md`, `04-API-CONTRACT.md` |
| **AI developer** | `05-AI-EXTRACTION-AND-RECONCILIATION.md` | `04-API-CONTRACT.md`, `03-DATABASE-DESIGN.md` |
| **All** | `01-PRODUCT-AND-MVP-SCOPE.md` | `02-SYSTEM-ARCHITECTURE.md` |

## Authoritative source of truth

When documents conflict, the order of authority is:

1. `MVP-BUILD-SPEC.md` — controls five-day scope and P0 acceptance criteria.
2. `04-API-CONTRACT.md` — controls the exact request/response payloads.
3. `03-DATABASE-DESIGN.md` — controls the database schema.
4. `architecture.md` — future-state reference only; **not** the current implementation plan.
5. `POST-MVP-ROADMAP.md` — deferred, out of scope for the MVP.

## Repository structure (relevant parts)

```
frontend/          React + Vite + Tailwind application (JS, not TS)
api/acc-api/       Rust crate — Hello World placeholder only (not MVP backend)
whatsapp-bot/      Node.js scaffold — placeholder only (WhatsApp deferred)
docs/              Engineering specification (this folder)
```

## How to contribute

1. Read `01-PRODUCT-AND-MVP-SCOPE.md` and accept the five-day boundary.
2. Read your role's implementation guide.
3. Implement against the contract in `04-API-CONTRACT.md` and `./api/openapi.yaml`.
4. Do not expand scope while any P0 acceptance criterion is incomplete.
5. Use synthetic data only. Never commit real complainant information or credentials.
