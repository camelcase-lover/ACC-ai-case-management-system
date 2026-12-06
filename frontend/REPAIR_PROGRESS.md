# Frontend Responsive Repair

Scope: **frontend/** only. Backend implementation, API schemas, database design, and migrations belong to the backend developer. The frontend sends the agreed complaint fields using the API property names and expects the backend to implement them.

## Baseline

- [x] Identified the route swap that made the Stitch mobile form render at every viewport.
- [x] Compared the pre-Stitch API-backed form and Stitch form field models, validation, navigation, evidence handling, and API payloads.
- [x] Confirmed the old payload used mismatched keys and the Stitch form generated a fake reference without calling the API.
- [x] Moved this tracker into `frontend/`; repair work is scoped to this folder.

## Phase 1 — One API-backed complaint workflow

Implementation:
- [x] Connected the active Stitch intake page to `createComplaint`.
- [x] Sends the expected API property names: `advocateFirm`, `advocateLskNumber`, `disputeCategory`, `incidentDate`, `claimedAmount`, and `incidentSummary`, alongside complainant details.
- [x] Removed the unsupported ID/passport field from the active intake UI rather than collecting personal data the agreed request model cannot accept.
- [x] Retains actual browser `File` objects and uploads them against the created complaint ID.
- [x] Fixed the shared API client so multipart uploads do not receive an incorrect JSON Content-Type header.
- [x] Added client-side file type and 10 MB size checks; upload failures are surfaced after complaint creation.
- [x] Added frontend tests for payload mapping, file upload, and required-field validation.

Verification:
- [ ] Run frontend tests and lint.
- [ ] Confirm with the backend developer that the additional complaint properties are implemented in the server request model.

## Phase 2 — Mobile Stitch + desktop presentation

Implementation:
- [x] Kept the Stitch header, step progress, step sheet, and sticky action bar on mobile.
- [x] Added a desktop step navigator and desktop action footer.
- [x] Both breakpoints render the same form state and submission handler.
- [x] Restored LSK number, dispute category, disputed amount, and incident date in the active form and review summary.
- [x] Wired step-sheet selection to the shared current-step state.
- [x] Wired camera, gallery, and file picker controls.

Verification:
- [ ] Browser-check mobile widths, including 390px.
- [ ] Browser-check tablet and desktop widths; confirm no duplicate form DOM or horizontal overflow.

## Phase 3 — Layout constraints

Implementation:
- [x] Hide the public desktop header on mobile intake routes, where the Stitch mobile header is rendered.
- [x] Restore sensible max-width constraints for public and officer content at desktop sizes.
- [x] Use two-column field layouts on desktop and single-column fields on mobile.

Verification:
- [ ] Check public and officer shells at mobile, tablet, and desktop widths.

## Phase 4 — Officer workspace regression audit

- [x] Reviewed Dashboard and Complaints table overflow handling.
- [x] Reviewed CaseWorkspace responsive split grid and tabs/actions.
- [ ] Browser-check Dashboard, Complaints, Cases, and CaseWorkspace at desktop and mobile widths; make targeted fixes only if a regression is visible.

## Phase 5 — Final verification

- [ ] `npm test`
- [ ] `npm run lint`
- [ ] `npm run build`
- [ ] Manual browser pass at mobile, tablet, and desktop breakpoints.

## Environment limitation

Changes are being committed through the GitHub repository connector; this session has no checked-out frontend runtime or browser session. Tests and viewport checks have **not** been run here. Do not mark a phase complete until its verification items pass.

## Latest frontend implementation commits

- `05c667e` — API-backed responsive Stitch intake.
- `a0f7b09` — multipart upload header handling.
- `eda2b4b` — camera/gallery/file picker wiring.
- `deb6a2c` — evidence file validation.
- `1f1d46c` / `0689848` — public/officer desktop layout constraints.
- `a4f1b95` / `d6f5511` — responsive intake submission and upload tests.
- `b07ae4c` — multipart request header test.
- `1f5678b` / `8eafd7e` / `d9d4a5f` — mobile drawer and step-sheet layering/accessibility fixes.
- `6e8610c` — full-bleed mobile intake shell.
- `71f2959` / `1cdb190` — preserve free-text county and dispute category entry.
- `80edb7e` / `88e7d2e` — align optional contact fields with the API contract.
- `f1753e7` — align the retained legacy form's request keys.
- `2e23c00` — multipart request test fixture.
