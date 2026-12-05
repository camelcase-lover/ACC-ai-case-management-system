# 01 — Product and MVP Scope

This document defines the product scope for the five-day hackathon MVP. It is the **authoritative source of truth** for what must be built. Anything not listed here is deferred to `docs/POST-MVP-ROADMAP.md`.

## Product purpose

The ACC AI Case Management System helps citizens lodge complaints against advocates and supports ACC officers in reviewing evidence, particularly financial transactions. The core insight is a **money-trail review workflow**: extract candidate payments from uploaded evidence, reconcile them against the claimed amount, and let a human officer confirm, correct, or reject each extraction.

## Actors

| Actor | Role | What they do |
|-------|------|--------------|
| Citizen | Member of the public | Submits a complaint and evidence; tracks case status by reference |
| ACC Officer | Case reviewer | Opens the complaint queue, reviews case workspaces, verifies transactions |

## MVP deliverables (P0)

| ID | Deliverable | Acceptance test |
|----|-------------|-----------------|
| MVP-01 | Citizen intake | Required fields validate; successful submission returns a unique reference |
| MVP-02 | Evidence upload | PDF and common image files accepted; stored privately and linked to complaint |
| MVP-03 | Public tracking | Reference lookup returns safe status only; no private notes or evidence |
| MVP-04 | Officer queue | Officer can list complaints and open a case |
| MVP-05 | Case workspace | Complaint, evidence, transactions, reconciliation, and review history visible |
| MVP-06 | Evidence extraction | Extract date, amount, currency, payer/payee/reference when visible, document, page, excerpt |
| MVP-07 | Source traceability | Every extracted fact links to a source page/excerpt; uncertain fields marked |
| MVP-08 | Deterministic reconciliation | Decimal-safe arithmetic shows claim, confirmed total, difference, and inputs |
| MVP-09 | Human verification | Officer can confirm, correct, or reject each candidate transaction |
| MVP-10 | Audit timeline | Submission, upload, processing, review actions have actor/system and timestamp |
| MVP-11 | Deployed demo | One working URL, synthetic seeded case, rehearsed end-to-end flow |

A narrow complete workflow is better than many disconnected screens.

## Explicit boundaries

**Included:**
- One web intake channel
- One officer web workspace
- One complaint/case model
- Private file storage
- PDF text extraction with OCR fallback
- One hosted LLM behind a small adapter for structured extraction
- Schema validation
- Decimal-safe backend calculations
- Manual officer review
- Basic status and event history
- Synthetic demo data

**Not included in the five-day MVP:**
- WhatsApp; public legal chatbot; legal RAG or precedent search; vector database
- Automated fraud, guilt, severity, or misconduct scoring
- Full Swahili translation; audio transcription
- Complex SSO/RBAC administration
- Automated SMS/email/statutory reminders
- External bank/M-Pesa/court integrations
- Redis, Kubernetes, microservices, elaborate observability
- Production certification or real complainant data

These are deferred, not abandoned.

## Key synthetic example (for demo and tests)

- Claimed amount: KES 850,000
- Three confirmed documented payments: KES 300,000 + KES 200,000 + KES 150,000
- Verified total: KES 650,000
- Difference: KES 200,000
- Label: **"not reconciled in currently verified evidence"** — not proof of theft or misconduct

## Definition of done

A clean browser session completes the demo without developer intervention; a reference is issued; files persist privately; officer opens the case; every displayed payment has a source; only confirmed rows affect totals; arithmetic matches inputs; officer can confirm/correct/reject; action appears in the timeline; public tracking leaks no private data; deployment uses synthetic data and labels itself a prototype.

## Data safety

- Use synthetic names, contacts, firms, documents, transaction records only.
- A difference between claimed amount and documented payments means "not reconciled in currently verified evidence" — never proof of theft or misconduct.
- Do not commit real complainant information or credentials.
