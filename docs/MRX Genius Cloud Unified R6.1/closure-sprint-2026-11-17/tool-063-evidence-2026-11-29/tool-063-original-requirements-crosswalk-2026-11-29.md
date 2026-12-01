# Tool 063 — original R6.1 requirements crosswalk (2026-11-29)

Source of requirements: the R6.1 initial prompt/checklist carried through
056–062, not a copied 062 ledger.

| ID | Original requirement | 063 implementation | Evidence | Status |
|---|---|---|---|---|
| R6.1-01 | Canonical tool identity | registry entry unchanged: ID/slug/title/category/href | `lib/tools/registry.ts` | PASS |
| R6.1-02 | Strict input boundary | Zod strict, two keys, unknown keys rejected | schema test | PASS |
| R6.1-03 | Validated → deterministic engine | pure `calculateSuppressionTimeline` | engine test | PASS |
| R6.1-04 | Strict result schema | `SuppressionResultSchema` with finite/range/int guards | result test | PASS |
| R6.1-05 | Descriptive validation | explicit N/A extension after arithmetic | pipeline test | PASS |
| R6.1-06 | Canonical ToolOutput | `createToolOutput`, registry identity, provenance, SEO links | pipeline test | PASS |
| R6.1-07 | Empty state | blank fields, no prefilled personal result | UI test | PASS |
| R6.1-08 | Partial state | label without weeks stays PARTIAL | contract + UI test | PASS |
| R6.1-09 | Invalid state | fractional/negative/out-of-range/text rejected with localized error | contract + UI test | PASS |
| R6.1-10 | Full state | valid weeks → FULL with descriptive timeline | UI test | PASS |
| R6.1-11 | Degraded state | forced pipeline failure → DEGRADED, no clinical value | degraded test | PASS |
| R6.1-12 | GENIUS-12 boxes | exactly 12 fixed boxes | UI test | PASS |
| R6.1-13 | CORE-5 order [2,3,7,9,12] | `data-core` c1..c5 on those boxes | UI test | PASS |
| R6.1-14 | EN/AR parity | 110 keys per locale, no undefined text | i18n + browser test | PASS |
| R6.1-15 | RTL and numeric direction | page RTL; numeric input `dir="ltr"` | UI + browser test | PASS |
| R6.1-16 | Privacy | no storage, no health network/API/DB/AI | storage spy + source scan + browser | PASS |
| R6.1-17 | Cross-tool boundary | manual re-entry only, canonical categories | contract test + browser hrefs | PASS |
| R6.1-18 | Export | local CSV, explicit N/A fields, gated | UI + contract test | PASS |
| R6.1-19 | Unit/build/type/lint | tsc, scoped ESLint, production build | build evidence | PASS |
| R6.1-20 | Browser evidence | EN/AR, desktop/mobile, states, 0 console errors | browser evidence | PASS |
| R6.1-21 | Clinical model approval | no approved model exists; clinical fields N/A | source assessment | BLOCKED (D-CLIN) |
| R6.1-22 | E4 deployment | no approved deployment in this cycle | open gates | BLOCKED |
| R6.1-23 | Owner acceptance | owner decision not recorded | open gates | PENDING_OWNER |

The 20 implementation rows are E3-local evidence. Rows 21–23 are independent
external gates and are **not** converted into local PASS claims.
