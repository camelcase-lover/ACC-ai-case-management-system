# Frontend UI Repair Progress

This log tracks the responsive UI repair on the `frontend` branch. Each phase is checked only after its implementation, verification, and commit are complete.

## Baseline
- [x] Confirm branch history and identify the Stitch route swap as the responsive regression.
- [x] Compare the legacy API-backed complaint form with the Stitch mobile form.
- [x] Inspect supporting form components, API contracts, layout wrappers, and tests before implementation.\n\n### Contract findings\n- The OpenAPI contract only accepts `complainantName`, `complainantPhone`, `complainantEmail`, `complainantCounty`, `advocateName`, `advocateFirm`, `incidentSummary`, `claimedAmount`, and `currency`.\n- The pre-Stitch form collects LSK number, dispute category, and incident date, but sends unsupported/mismatched keys (`lskNumber`, `category`, `incidentDate`, `firmName`). Those values are not persisted by the documented API.\n- The Stitch form collects ID number, but does not call the API at all; it fabricates a reference and drops actual File objects before upload.\n- A correct end-to-end repair cannot claim to preserve those extra fields until the backend contract is extended or product requirements explicitly decide they are not submitted. No form payload will be silently changed to discard them.

## Repair phases
- [ ] Phase 1 — Restore a single API-backed complaint workflow; retain the existing field model, validation, navigation, evidence upload, and backend payload.
- [ ] Phase 2 — Integrate the Stitch mobile presentation at mobile widths and provide a deliberate desktop presentation at larger widths.
- [ ] Phase 3 — Restore sensible desktop layout constraints in public/officer shells without breaking tablet/mobile layouts.
- [ ] Phase 4 — Audit dashboard, cases, complaints, and case workspace for unintended desktop regressions; preserve existing functionality.
- [ ] Phase 5 — Run available lint, tests, and production build; fix regressions and document any verification gaps.

## Commit log
| Phase | Commit | Verification |
|---|---|---|
| Progress tracker | To be recorded | Tracker created |
