# Deferred Product Roadmap — Not in the Five-Day MVP

> **DEFERRED / NOT CURRENTLY IN SCOPE.** This document preserves the wider product direction and specifies potential follow-on flows. These are not hackathon commitments, acceptance criteria, or reasons to delay the MVP.

## 1. Promotion rule

Finish, test, deploy, and rehearse every P0 item in [MVP-BUILD-SPEC.md](./MVP-BUILD-SPEC.md) first. A deferred item may be started only when the full demo works from a clean session, failure states are tested, arithmetic and source references are verified, public tracking is privacy-safe, and the team explicitly assigns an owner and a small acceptance-tested slice. Otherwise leave it documented.

## 2. Deferred feature register

| ID | Feature | Why deferred | Priority after MVP |
|---|---|---|---|
| FUT-01 | WhatsApp intake/status | Provider, webhook, session, media, consent work | High |
| FUT-02 | Guided completeness assessment | Needs approved rules and non-blocking UX | High |
| FUT-03 | Multi-document financial matching | More complex than summing confirmed rows | High |
| FUT-04 | Advocate/firm repeat-pattern view | Identity resolution and false-match safeguards | Medium |
| FUT-05 | Investigation notes, tasks, assignment | Workflow expansion | Medium |
| FUT-06 | English/Swahili localization | Reviewed translations required | Medium |
| FUT-07 | Audio/voice transcription | ASR, language and consent complexity | Medium |
| FUT-08 | AI classification/triage suggestions | Needs labeled evaluation set and human override | Medium |
| FUT-09 | Citation-grounded legal assistant | High risk if sources/answers are wrong | Medium |
| FUT-10 | Similar-case retrieval | Requires approved anonymized corpus | Low/Medium |
| FUT-11 | Notifications and statutory/SLA reminders | Requires approved rules and reliable delivery | Medium |
| FUT-12 | Institutional auth and detailed RBAC | Required before real institutional use | Critical before production |
| FUT-13 | Analytics and reports | Needs stable metric definitions/privacy controls | Medium |
| FUT-14 | Payment/court/external integrations | Provider access and legal agreements | Low |
| FUT-15 | Production security and governance | Mandatory before real data/operations | Critical before production |

## 3. Deferred workflows and acceptance criteria

### FUT-01 — WhatsApp intake and status lookup

**Flow:** Citizen starts with the verified service number; bot explains purpose/limits and obtains consent; citizen selects language; bot collects the same minimum fields as web intake; citizen attaches supported photos/PDFs; media is validated and sent to the same complaint/document backend; backend returns a reference; citizen can later request a privacy-safe status summary using that reference. Ambiguous input, unsupported media, or provider failure must produce a clear fallback and must not claim a complaint was filed.

**Acceptance:** web and WhatsApp create the same record shape; webhook signatures are verified; retries are idempotent; consent and delivery events are auditable; status lookup reveals no private notes/evidence/contact data; outages are recoverable.

**Dependencies:** WhatsApp Business provider/account, verified webhook, consent wording, applicable message templates, backend idempotency and rate limits.

### FUT-02 — Guided complaint completeness assessment

**Flow:** Evaluate an approved checklist after narrative/evidence submission: advocate/firm identified, engagement described, approximate dates supplied, issue explained, requested outcome stated, relevant records attached where available. Show missing items as plain-language suggestions; allow submission despite non-critical gaps. Officer sees the checklist with evidence references and can mark satisfied, not applicable, or still missing; overrides require a reason and audit event.

**Acceptance:** each item has a versioned rule and reason; citizen warnings are non-blocking; officer can override; no complaint is automatically rejected. This is not an admissibility or legal merits decision.

### FUT-03 — Multi-document financial matching

**Flow:** Extract candidate payments, receipts, transfers, refunds, fees, and balances across documents; normalize date/currency/amount/reference while retaining originals; suggest matches using exact references, equal amounts, date windows, and party names; display match reasons and source pages; officer accepts/rejects links; recompute ledger from accepted relationships; show unmatched, duplicate-looking, reversed, and disputed items separately; export a traceable report.

**Rules:** suggestions are not confirmed transactions; equal amounts alone do not prove a match; reversals/refunds remain separate linked events; currencies are not netted without an explicit sourced exchange rate/date; distinguish received, disbursed, fees, balances, and alleged amounts.

**Acceptance:** every suggestion has an explainable reason; links are reversible/audited; report totals reproduce from visible source rows.

### FUT-04 — Advocate/firm repeat-pattern view

**Flow:** Authorized investigator searches prior complaints using verified identifiers; system displays possible related cases with match reasons, not an opaque risk score; officer confirms identity links; only authorized metadata is shown; false links can be corrected with an audit record.

**Guardrails:** allegations are not findings; no public blacklist or adverse action from complaint counts; name similarity alone is insufficient identity proof. Requires lawful access, privacy review, and reliable outcome/status data.

### FUT-05 — Investigation notes, tasks, and assignment

**Flow:** Supervisor assigns case; investigator creates internal notes and follow-up tasks with owner/due date; tasks move through open/in-progress/blocked/completed; timeline records assignments and changes; supervisor reviews workload/overdue tasks.

**Acceptance:** notes are access-controlled and edits audited; task owner/status are explicit; citizen-facing messages are separate from internal notes.

### FUT-06 and FUT-07 — Localization and audio

Citizen chooses a supported language; interface, consent, validation, and status messages use reviewed translations. Original text is retained separately from translations. Voice notes are accepted only for supported formats and consented purposes; transcript links to original audio and carries language/confidence metadata; officer can compare audio, transcript, and translation.

**Acceptance:** translations reviewed by a competent speaker; transcript corrections audited; low-confidence transcripts require human review; unsupported formats/languages fail clearly. Never silently replace an original statement with a machine translation.

### FUT-08 — AI classification and triage suggestions

Analyze narrative/evidence and suggest broad issue categories or missing facts; show supporting text and uncertainty; officer accepts, edits, or ignores; store model/version and officer action for evaluation.

**Acceptance:** tested on a reviewed dataset; uncertainty visible; override easy; errors documented. Do not score complainants/advocates as fraudulent/dangerous or automatically reject, close, or escalate a complaint.

### FUT-09 — Citation-grounded legal information assistant

Separate public procedural information from officer research. Search an approved, versioned corpus of statutes, regulations, and official guidance; generate only from retrieved material; attach verified source/section/page links; abstain when sources do not support an answer; let users open originals.

**Acceptance:** source coverage measured; citations verified; abstention tested; known and adversarial questions evaluated. No personalized legal advice, outcome prediction, fabricated citations, or public access to confidential case files. Legal content requires expert review and update/version tracking.

### FUT-10 — Similar-case retrieval

Search only approved historical decisions or anonymized summaries; apply metadata filters and semantic retrieval; show match reasons and source record; officer decides relevance. Results are research aids, not binding precedent or outcome predictions.

**Dependencies:** corpus permission, anonymization, quality review, metadata, retention policy, and relevance evaluation.

### FUT-11 — Notifications and statutory/SLA reminders

Approved policy defines milestone, deadline, calendar, and responsible role; backend calculates due dates from versioned rules; dashboard shows upcoming/overdue work; optional provider sends email/SMS/WhatsApp; delivery, failure, retry, and acknowledgement are logged; authorized date corrections require reasons.

**Guardrails:** never invent statutory deadlines; account for weekends/holidays only when approved rules say so; notification is not proof of service.

### FUT-12 — Authentication and role-based access

Potential roles: citizen, intake officer, investigator, supervisor, administrator, auditor. Before real use require approved institutional auth/SSO, server-side authorization on every protected endpoint, least-privilege case/document access, session expiry/revocation, secure recovery, separate public tracking tokens, and audit of sensitive access/admin changes. Hidden frontend routes/client role flags are not security.

### FUT-13 — Analytics and reporting

Potential reports: intake volume, status distribution, bottlenecks, completeness, time-to-first-review, reconciliation workload. Define every metric and denominator; distinguish allegations from findings; restrict identifying small groups; export only authorized fields; never present a dashboard score as a misconduct finding.

### FUT-14 — External integrations

Potential payment-provider statements, court/e-filing references, document verification, and approved government systems. Each requires a named use case, provider authorization, legal basis/data-sharing agreement, security review, rate-limit/retry handling, and source attribution. No scraping or credential-sharing shortcut.

### FUT-15 — Production hardening and governance

Before real institutional use: threat model and independent security review; encryption/key management/secrets rotation; private storage, short-lived signed access and malware scanning; data minimization and retention/deletion policy; tested backups/restores; monitoring/alerting/error tracking; load/accessibility/browser testing; model/provider risk review and prompt-injection defenses; institutional/legal approval, staff training, operational ownership, and incident response. The hackathon prototype must not be represented as officially approved.

## 4. Recommended continuation order

1. **Required before real users:** authentication/authorization, privacy, secure file access, backup/restore, audit integrity.
2. **Workflow value:** completeness assessment, notes/tasks, improved financial matching.
3. **Access:** WhatsApp, reviewed English/Swahili experience, notifications.
4. **Decision support:** classification, legal source assistant, similar-case retrieval—each evaluated and human-reviewed.
5. **Institutional scale:** integrations, analytics, monitoring, governance.

This is a suggested sequence, not a promise to implement everything.

## 5. “Finished early” checklist

Finishing the screens is not enough. Run the complete demo from a clean browser; test upload failure, malformed documents, model timeout, and empty states; independently verify arithmetic and source excerpts; ensure pending/rejected rows do not enter totals; verify public tracking privacy; deploy and rehearse the exact judge-facing build. Then choose **one** small deferred feature, assign an owner, and define a demonstrable acceptance test. Do not start several roadmap items in parallel.

## 6. Product boundary

This is a hackathon prototype, not an official ACC service. Do not use real complainant/advocate personal data without authorization and appropriate safeguards. Allegations, AI outputs, extracted amounts, and unmatched balances are review material—not findings of fact or determinations of professional misconduct.
