# Frontend Engineering & UI Standards — ACC Web Application

This repository includes the React + Tailwind CSS frontend (`frontend/`) for the **Advocates Complaints Commission (ACC) Portal**. Backend and infrastructure decisions are handled separately—keep all work scoped strictly to `frontend/` unless explicitly instructed otherwise.

## 1. Frontend Scope & Boundaries
- Work exclusively inside `frontend/src/` using the existing directory structure (`frontend/src/pages/` and `frontend/src/utils/constant.js`).
- Do not introduce new UI libraries, icon packs, or unrequested folders.
- Drive all UI screens from structured data in `frontend/src/utils/constant.js` using clean React state so screens remain interactive and demo-ready.

## 2. Core UI Product Flows
Every frontend screen must stay focused on clear, functional user tasks without clutter:
1. **Citizen Intake & Gatekeeper (`SubmitComplaint.jsx`):** Bilingual (`EN` / `SW`) complaint submission form with file upload and clear pre-submission warnings when key documents (such as a signed retainer agreement or payment slip) are missing or when a dispute may belong in another forum. Warnings remain non-blocking.
2. **Citizen Case Tracker (`TrackComplaint.jsx`):** Compact reference-ID lookup displaying clear progress stages and follow-up document upload.
3. **Officer Triage Queue (`Dashboard.jsx`, `Complaints.jsx`, `Cases.jsx`):** Clean overview table showing incoming cases ranked by urgency, response deadlines, and linked-complaint indicators for advocates with multiple files.
4. **Single-Case Investigation Workspace (`CaseWorkspace.jsx`):** Decluttered two-column tabbed workspace displaying the Money-Trail Ledger (extracted payment dates, amounts, and linked receipt excerpts), case chronology, officer notes, statutory citations, and similar precedent cases.

## 3. Design & Code Rule References
- Follow `.kilocode/rules/design.md` for all colors, spacing, typography, borders, and layout rules.
- Follow `.kilocode/rules/stack.md` for React component patterns, routing, and state management.
