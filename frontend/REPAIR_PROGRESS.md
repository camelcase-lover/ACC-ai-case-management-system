# Frontend UI Repair Progress

This log tracks the responsive UI repair on the `frontend` branch. Each phase is checked only after its implementation, verification, and commit are complete.

## Baseline
- [x] Confirm branch history and identify the Stitch route swap as the responsive regression.
- [x] Compare the legacy API-backed complaint form with the Stitch mobile form.
- [x] Inspect supporting form components, API contracts, layout wrappers, and tests before implementation.\n\n### Contract findings\n- The OpenAPI contract only accepts `complainantName`, `complainantPhone`, `complainantEmail`, `complainantCounty`, `advocateName`, `advocateFirm`, `incidentSummary`, `claimedAmount`, and `currency`.\n- The pre-Stitch form collects LSK number, dispute category, and incident date, but sends unsupported/mismatched keys (`lskNumber`, `category`, `incidentDate`, `firmName`). Those values are not persisted by the documented API.\n- The Stitch form collects ID number, but does not call the API at all; it fabricates a reference and drops actual File objects before upload.\n- A correct end-to-end repair cannot claim to preserve those extra fields until the backend contract is extended or product requirements explicitly decide they are not submitted. No form payload will be silently changed to discard them.



### Approved API contract extension
- [x] User approved persisting the legacy form's LSK number, dispute category, and incident date.
- [x] Extended `CreateComplaintRequest` and officer `ComplaintDetail` in `docs/api/openapi.yaml` with `advocateLskNumber`, `disputeCategory`, and `incidentDate`.
- [x] Updated `docs/04-API-CONTRACT.md` and `docs/03-DATABASE-DESIGN.md` to define the fields and validation.
- [x] Added additive PostgreSQL migration `docs/database/migrations/002_complaint_intake_metadata.sql`; fields are nullable for existing records and older clients.
- [ ] Backend persistence implementation and migration execution remain pending: repository contains only the Rust Hello World placeholder; FastAPI is specified in `docs/08-BACKEND-IMPLEMENTATION.md` but no FastAPI service is present.

## Repair phases
- [ ] Phase 1 — Restore a single API-backed complaint workflow; retain the existing field model, validation, navigation, evidence upload, and backend payload.
- [ ] Phase 2 — Integrate the Stitch mobile presentation at mobile widths and provide a deliberate desktop presentation at larger widths.
- [ ] Phase 3 — Restore sensible desktop layout constraints in public/officer shells without breaking tablet/mobile layouts.
- [ ] Phase 4 — Audit dashboard, cases, complaints, and case workspace for unintended desktop regressions; preserve existing functionality.\n  - Audit performed: Dashboard and Complaints tables are wrapped in horizontal overflow containers; CaseWorkspace retains a responsive `grid-cols-1 lg:grid-cols-12` split layout and its tabs/actions. No safe functional edits justified from source review alone; preserve these pages pending browser verification.
- [ ] Phase 5 — Run available lint, tests, and production build; fix regressions and document any verification gaps.

## Current execution status\n- Working branch: `repair/responsive-ui` (created from `frontend`).\n- Phase 1 remains in progress. The user approved the API extension; OpenAPI, API contract, database design, and an additive SQL migration now include `advocateLskNumber`, `disputeCategory`, and `incidentDate`. The actual FastAPI service is absent, so database execution and backend persistence cannot yet be implemented or verified in this repository.\n- No application runtime code has been changed yet. The current commits update the API/database contract, add migration `002`, and maintain this progress log. The Rust crate remains a placeholder.\n- The GitHub connector can edit repository files but this session has no checked-out project runtime, so npm lint/tests/build and viewport/browser verification cannot be run here. Do not mark implementation phases complete without those checks.\n\n## Commit log
| Phase | Commit | Verification |
|---|---|---|
| Progress tracker | `aadacc4` | Tracker created on `frontend` |\n| Contract/audit update | `e0859ad` | Initial OpenAPI contract and form/API mismatches documented |
| Complaint metadata contract extension | `8ea9ccf`–`e774d3a` | OpenAPI request/response, API contract, and database design updated |
| Additive schema migration | `e320782` | SQL migration file added; not executed against a database |
