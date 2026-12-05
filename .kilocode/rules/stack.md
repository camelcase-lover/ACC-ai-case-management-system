# Frontend Stack & Component Conventions

## 1. Tech & File Organization
- **Framework:** React (Vite) with Tailwind CSS (`frontend/`).
- **Routing:** Centralize all routes in `frontend/src/pages/routes/AppRoutes.jsx` with role-aware layouts:
  - `frontend/src/pages/PublicLayout/PublicLayout.jsx` for Citizen Portal routes (`/`, `/submit`, `/track`, `/rights`).
  - `frontend/src/pages/acc-officer/OfficerLayout.jsx` for ACC Officer routes (`/officer/dashboard`, `/officer/complaints`, `/officer/cases`, `/officer/cases/:caseId`, `/officer/tasks`).
- **Component Placement:** Keep `LegalAssistant.jsx` and `SimilarCases.jsx` imported cleanly inside `CaseWorkspace.jsx` (note: they were originally scaffolded under `pages/errors/`).

## 1.5 Language Rule (mandatory)

- **Plain JavaScript only (`.jsx`).** No TypeScript files (`.ts` / `.tsx`) anywhere in `frontend/src/`. Do not add TypeScript interfaces, types, or annotations. If a doc references TypeScript, implement it as a plain JS object with JSDoc comments instead. All API client modules, types, and hooks live as `.jsx` / `.js` files.

## 2. State & Mock Data Rules
- **Single Source of Truth:** Import initial records, status definitions, misconduct categories, and statutory citations from `frontend/src/utils/constant.js` (`MOCK_CASES`, `CASE_STATUSES`, `MISCONDUCT_CATEGORIES`, `OFFICER_KPIS`, `MOCK_LEGAL_RAG_SEED`).
- **Pure React State:** Never inject raw `<script>` tags or `document.querySelector` DOM manipulation when converting HTML mockups. Use idiomatic React `useState`, `useMemo`, and controlled form inputs.
- **Deterministic UI Calculations:** Any financial totals, shortfalls, or SLA countdowns displayed in components must be calculated cleanly in JavaScript from the underlying case data.
