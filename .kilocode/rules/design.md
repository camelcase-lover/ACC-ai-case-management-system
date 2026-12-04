# Frontend Design System & UI Rules (ACC Portal)

All React pages and components inside `frontend/src/` MUST follow these exact visual and layout rules without deviation.

## 1. Strict 3-Color Palette
Use ONLY these three core colors plus neutral surface/divider tokens:
- **Page Canvas (`bg-background`):** `#F7F7F5` (warm architectural off-white paper)
- **Primary Ink (`text-ink`):** `#111111` (carbon black for headings, body text, and table rows; use opacity variants like `text-ink/70` for secondary labels)
- **Single Functional Accent (`bg-primary` / `border-primary`):** `#0F3D2E` (deep institutional forest green — used ONLY for primary action buttons, active navigation/tab underlines, and verified/high-priority status tags)
- **Surface (`bg-surface`):** `#FFFFFF` (used ONLY for borderless content panels and form inputs)
- **Subtle Borders & Hairlines:** `#D4D4D0` (`border-border` on form inputs only) and `#E5E5E0` (`border-divider` for thin horizontal section/row dividers)

**Forbidden:** Do NOT introduce traffic-light multi-color badges (no bright red/yellow/blue pill tags), gradients, dark-mode toggles, or drop shadows.

## 2. Layout, Spacing & Borders
- **No Wireframe Boxes:** Never put outer borders around cards, containers, step bars, file lists, or callouts. Create hierarchy through generous whitespace (`p-8` inside surface panels, `gap-8` between sections) and `#FFFFFF` panels resting on the `#F7F7F5` background.
- **Crisp Corners:** Use `rounded` (`4px`) on buttons, inputs, status tags, and panels. Never use `rounded-full` pills or `rounded-xl` cards.
- **Compact Controls:** Form inputs, search bars, and buttons must use compact standard heights (`h-9` / `36px` or `h-10` / `40px`) and proportional widths (e.g., `w-64` or `w-72` for search inputs)—never full-width oversized hero inputs.
- **Decluttered Workspaces:** Never stack more than two vertical panels in a column. When a view has multiple sub-views (e.g., Case Brief, Evidence/OCR, Notes, AI Triage, Legal Citations, Similar Cases), organize them into clean horizontal text tabs with a `2px` `#0F3D2E` bottom border on the active tab.

## 3. Typography & Content Discipline
- **Fonts:** `Inter` for all headings, labels, and body copy; `JetBrains Mono` (`font-mono tabular-nums`) for case IDs (`ACC-2026-0419`), LSK numbers (`P.105/14892/18`), KES currency amounts, dates, and statutory citations.
- **Zero Decorative Icons or Filler:** Do NOT add SVG icons, emojis, avatars, illustrations, or decorative badges anywhere in headers, buttons, tabs, or lists. Every element on the page must carry functional data or actions.
- **Bilingual Support:** Citizen-facing screens must support clean switching between English (`EN`) and Swahili (`SW`).
