# 06 — Frontend Implementation

This document specifies the frontend implementation for the MVP. The frontend owner implements against `04-API-CONTRACT.md` and the TypeScript interfaces in `07-FRONTEND-API-INTEGRATION.md`.

## Current state (as inspected)

- Stack: React 19 + Vite + Tailwind CSS, plain JavaScript (`.jsx`), `@/` path alias.
- Router: `react-router-dom` with `AppRoutes.jsx` and role-aware layouts (`PublicLayout`, `OfficerLayout`).
- Mock data: `frontend/src/utils/constant.js` (`MOCK_CASES`, `CASE_STATUSES`, `MISCONDUCT_CATEGORIES`, `OFFICER_KPIS`, `MOCK_LEGAL_RAG_SEED`).
- Existing working components (preserve): `PublicLayout`, `OfficerLayout`, `SubmitComplaint`, `TrackComplaint`, `Dashboard`, `Complaints`, `Cases`, `CaseWorkspace`, `AISummary`, `ClassificationResult`, `DocumentViewer`, `LegalAssistant`, `SimilarCases`, `Notfound`.
- Empty scaffolds (need implementation or removal): `ProtectedRoute.jsx`, `validators.js`, `permissions.js`, `formatDate.js`, `DocumentUpload.jsx`, `DocumentList.jsx`, `InvestigationPanel.jsx`, `InvestigationNotes.jsx`, `Tasks.jsx`, `Chatbot.jsx`.
- No API client layer exists. `src/.env.example` declares `VITE_API_URL=` (empty).
- Styling follows `.kilocode/rules/design.md`: 3-color palette, 4px radius, Inter + JetBrains Mono, no decorative icons.

**Preserve existing working code.** Do not rewrite working components to match a theoretical architecture. Add the API integration layer and wire screens to real endpoints.

## Design system rules (from .kilocode/rules/design.md)

- Colors: `background=#F7F7F5`, `ink/on-background=#111111`, `primary=#0F3D2E`, `surface=#FFFFFF`, `border=#D4D4D0`, `divider=#E5E5E0`.
- `rounded` (4px) on buttons/inputs/tags/panels. No `rounded-full`, no `rounded-xl`.
- No traffic-light badges, gradients, dark-mode toggles, drop shadows.
- No outer wireframe boxes; hierarchy via whitespace and `#FFFFFF` panels on `#F7F7F5`.
- Compact controls: `h-9`/`h-10`, proportional widths (`w-64`/`w-72`).
- Tabs: horizontal text tabs with 2px `#0F3D2E` bottom border on active.
- Fonts: Inter (headings/body), JetBrains Mono (`tabular-nums`) for case IDs, LSK numbers, KES amounts, dates.
- No decorative icons/emojis/avatars. Bilingual EN/SW toggle on citizen screens.

## Route definitions

| Path | Layout | Component | Purpose |
|------|--------|-----------|---------|
| `/` | PublicLayout | SubmitComplaint | Citizen intake |
| `/submit` | PublicLayout | SubmitComplaint | Citizen intake |
| `/track` | PublicLayout | TrackComplaint | Public reference lookup |
| `/rights` | PublicLayout | Notfound | (deferred: legal chatbot) |
| `/officer` | OfficerLayout | Dashboard | KPI + triage queue |
| `/officer/dashboard` | OfficerLayout | Dashboard | (alias) |
| `/officer/complaints` | OfficerLayout | Complaints | complaints list |
| `/officer/cases` | OfficerLayout | Cases | active cases list |
| `/officer/cases/:caseId` | OfficerLayout | CaseWorkspace | single-case workspace |
| `/officer/tasks` | OfficerLayout | (empty Tasks.jsx) | deferred |
| `*` | — | Notfound | 404 |

## Screen specifications

### Public complaint intake — SubmitComplaint.jsx

**Layout/sections:**
1. Header (PublicLayout): ACC wordmark, nav (Submit/Track/Rights), EN/SW toggle, Officer Portal link.
2. Page title + statutory subtitle.
3. Step indicator (borderless text steps): 01 Complainant → 02 Advocate & Incident → 03 Evidence → 04 Review.
4. Section 1: Advocate & Matter Details (2-col grid): advocate name, law firm, LSK number (mono), dispute category (select from `MISCONDUCT_CATEGORIES`), claimed amount KES (mono), incident date (mono).
5. Section 2: Statement of Facts (textarea).
6. Section 3: Evidence Upload & AI Completeness Check (dropzone + file list + missing-info alert).
7. Bottom action row: Save Draft + primary "Continue to Review" (`#0F3D2E`).

**Components:** form fields, file input, file list table, alert callout, buttons.

**Fields:** advocate_name, law_firm, lsk_number, dispute_category, disputed_amount, incident_date, chronological_account, evidence files.

**Interactions:** controlled inputs; file add/remove; missing-count alert; submit → call `createComplaint()` then `uploadDocument()` for each file → navigate to `/track?id=<reference>`.

**API:** `POST /complaints`, `POST /complaints/{id}/documents`.

**States:** loading (submit), error (validation/api), empty (no files), success (confirmation + reference).

**Dependencies:** backend complaint + document endpoints; `VITE_API_URL`.

### Public tracking — TrackComplaint.jsx

**Layout/sections:** lookup input (mono, `w-80`), Lookup button; case summary strip (reference + status tag); case details grid (advocate, category, officer); 5-stage progress timeline (`CASE_STATUSES`); action-requested callout with document upload.

**Components:** lookup form, status tag, timeline list, alert callout, file input.

**Fields:** case reference input.

**Interactions:** type reference → lookup → `GET /tracking/{reference}` → render case or "not found"; upload requested doc → `POST /complaints/{id}/documents`.

**API:** `GET /tracking/{reference}`, `POST /complaints/{id}/documents`.

**States:** loading, empty (no match), error, success (case displayed).

**Privacy:** safe fields only; no contact details, private evidence, officer notes.

### Officer dashboard — Dashboard.jsx

**Layout/sections:** KPI metric cards (4), search input, severity filter tabs (All/High Severity/Awaiting Info), triage table.

**Components:** KPI cards, search input, tab buttons, table, "Open →" links.

**Fields:** search query, filter.

**Interactions:** search filters rows; severity tabs filter; "Open →" navigates to `/officer/cases/:caseId`.

**API:** `GET /officer/complaints`.

**States:** loading, empty, error, success.

### Officer complaints list — Complaints.jsx

Table of all complaints with search and "Open →" links. API: `GET /officer/complaints`.

### Officer active cases — Cases.jsx

Table of active cases with search, category, severity, "Open →" links. API: `GET /officer/complaints`.

### Officer case workspace — CaseWorkspace.jsx

**Layout:** two-column grid (left 8/12, right 4/12).

**Left tabs:** Case Brief & Timeline (AISummary), Evidence & OCR (DocumentViewer), Officer Notes (add note form).

**Right tabs:** AI Triage (ClassificationResult), Legal Assistant (LegalAssistant seed), Similar Cases (SimilarCases).

**Header:** case title, LSK number + claim + SLA (mono), "Issue Notice" button.

**Components:** tabs, AISummary, DocumentViewer, notes list + form, ClassificationResult, LegalAssistant, SimilarCases.

**Interactions:** tab switching; add note (local state only in MVP); review transactions (see integration doc).

**API:** `GET /officer/cases/{caseId}` (complaint, documents, transactions, reconciliation, audit); `PATCH /officer/transactions/{id}` (review).

**States:** loading, empty, error, success.

**Note:** reconciliation review controls and transaction ledger are rendered here from `GET /officer/cases/{id}` payload.

## API client architecture

No existing client layer. Create `src/api/` (see `07-FRONTEND-API-INTEGRATION.md`):
- `client.ts` — shared fetch client with base URL, timeout, error handling
- `complaints.ts`, `documents.ts`, `cases.ts`, `transactions.ts`, `audit.ts`
- Types in `src/types/`

## State management

Pure React `useState`/`useMemo`. No external state library. Mock data in `constant.js` used only as fallback/demo while APIs are unavailable. Controlled form inputs. No `document.querySelector` or raw `<script>`.

## Loading/error/empty/success states

Every screen must handle:
- **Loading:** skeleton/spinner while fetching
- **Error:** clear message + retry where applicable
- **Empty:** "no cases found" / "no documents" state
- **Success:** confirmation + reference / updated ledger

## Authentication/authorization boundaries

MVP: demo-only frontend gate for `/officer/*`. No real auth. Label officer area as demo-only. Future: FUT-12 institutional auth/RBAC.

## File upload behavior

- `multipart/form-data` via `FormData`
- Validate type/size client-side before send (server re-validates)
- Max 10 MB; allowed types: pdf/jpeg/jpg/png
- Show file name + size; `[OCR VERIFIED]` tag when processing complete
- Never expose storage credentials or public evidence URLs

## Responsive behavior

Single-column on mobile; two-column workspace on lg+. Compact controls (`h-9`/`h-10`).

## Mock-data strategy

Use `constant.js` mock data as the demo fallback when `VITE_API_URL` is unset or backend unavailable. Clearly label as demo/synthetic. Switch to real API calls once endpoints are implemented.
