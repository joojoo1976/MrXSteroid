# Tool 063 — GENIUS-12 / CORE-5 report (2026-11-29)

CORE-5 fixed order: **2, 3, 7, 9, 12** → `c1..c5`.

| # | Box | Content | Source | Core |
|---:|---|---|---|---|
| 1 | KPI | entered weeks | engine | — |
| 2 | Primary result | descriptive cycle timeline, caption that it is not suppression/recovery | engine | c1 |
| 3 | Formula | `months = weeks / 4.345`, `blocks = floor(weeks / 8)` | contract | c2 |
| 4 | Inputs summary | valid duration recorded or missing; label is context | engine | — |
| 5 | What-if | hypothetical whole weeks → same arithmetic, no clinical value | local arithmetic | — |
| 6 | Sensitivity | one week ≈ 0.2 month; block is calendar count, not biology | contract | — |
| 7 | Safety | no percentage/recovery/PCT/fertility inference; no diagnosis; no age rule | safety list | c3 |
| 8 | Cross-tool | 062 and 064 canonical links, manual re-entry only | registry + contract | — |
| 9 | Evidence | E1 arithmetic only; clinical sources not approved | source assessment | c4 |
| 10 | Export | local CSV, gated to FULL, explicit N/A fields | contract | — |
| 11 | History | no draft/history/dashboard/cloud record | privacy report | — |
| 12 | Next actions + state | clinician discussion, no medication change, export as duration record | safety | c5 |

## UI invariants

- Exactly 12 `data-r6-box` nodes; numbers 1–12 unique.
- `data-core` exactly on 2,3,7,9,12.
- No rating widget, no AI panel, no history control.
- Export button disabled outside FULL.
- Every box has a visible heading and no undefined text.
- Arabic renders RTL; numeric field stays LTR.

## Test

`components/tools/tool-063-testicular-suppression-calculator.test.tsx` asserts
12 boxes and the CORE-5 mapping; browser evidence asserts the same in the
production route.
