# Tool 065 — original R6.1 requirements crosswalk (2026-12-01)

Source of requirements: the R6.1 initial prompt/checklist carried through 056–064, not a copied ledger.

| ID | Original requirement | 065 implementation | Evidence | Status |
|---|---|---|---|---|
| R6.1-01 | Canonical tool identity | registry unchanged: ID/slug/title/category/href | registry + route probe | PASS |
| R6.1-02 | Strict input boundary | Zod strict, two keys, unknown keys rejected | schema test | PASS |
| R6.1-03 | Validated → deterministic engine | pure `calculateTestosteroneExposure` | engine test | PASS |
| R6.1-04 | Strict result schema | finite/range guards on weekly/daily | schema test | PASS |
| R6.1-05 | Descriptive validation | explicit N/A extension after arithmetic | pipeline test | PASS |
| R6.1-06 | Canonical ToolOutput | registry identity, provenance, SEO links | pipeline test | PASS |
| R6.1-07 | Empty state | blank dose/frequency, no prefilled result | UI + browser | PASS |
| R6.1-08 | Partial state | one field entered stays PARTIAL | contract + UI + browser | PASS |
| R6.1-09 | Invalid state | non-numeric/too-precise/out-of-range rejected locally | contract + UI + browser | PASS |
| R6.1-10 | Full state | valid fields → FULL descriptive exposure | UI + browser | PASS |
| R6.1-11 | Degraded state | forced failure → DEGRADED, no clinical value | degraded test | PASS |
| R6.1-12 | GENIUS-12 boxes | exactly 12 fixed boxes | UI + browser | PASS |
| R6.1-13 | CORE-5 order [2,3,7,9,12] | `data-core` c1..c5 | UI + browser | PASS |
| R6.1-14 | EN/AR parity | 111 keys per locale, no undefined text | i18n + browser | PASS |
| R6.1-15 | RTL and numeric direction | page RTL; numeric fields `dir="ltr"` | UI + browser | PASS |
| R6.1-16 | Privacy | no health storage, API/DB, session or AI | spy + source scan + browser | PASS |
| R6.1-17 | Cross-tool boundary | manual re-entry only, canonical categories | contract + browser hrefs | PASS |
| R6.1-18 | Export | local CSV, explicit N/A fields, gated | UI + contract test | PASS |
| R6.1-19 | Unit/build/type/lint | tsc, scoped ESLint, production build | build evidence | PASS |
| R6.1-20 | Browser evidence | EN/AR, desktop/mobile, states, 0 failures | browser evidence | PASS |
| R6.1-21 | Clinical model approval | no approved model; clinical fields N/A | safety report | BLOCKED (D-CLIN) |
| R6.1-22 | E4 deployment | no approved deployment | open gates | BLOCKED |
| R6.1-23 | Owner acceptance | owner decision not recorded | open gates | PENDING_OWNER |

The 20 implementation rows are E3-local evidence. Rows 21–23 are independent external gates and are **not** converted into local PASS claims.

