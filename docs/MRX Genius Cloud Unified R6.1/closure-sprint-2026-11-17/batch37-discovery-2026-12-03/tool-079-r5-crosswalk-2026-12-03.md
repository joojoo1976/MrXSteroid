# Tool 079 — R5 Crosswalk (Read-Only)

**Tool:** `mrx.tool.079-fat-metabolism-calculator`
**Baseline:** `dcc58096ce64c4315efcd080d23e76012bfa4d95`
**Gate:** B18 requires **Batch 17 accepted**. B17 is not accepted and is not technically complete.

## 1. R5 proposals P1–P10

| Proposal | Current state | Disposition | Reason |
| --- | --- | --- | --- |
| **P1. Formula evidence copilot** — versioned formula sheet plus `estimated_fat_oxidation_g_hr`; source with method, units, population and date | NOT IMPLEMENTED. Engine uses a fixed substrate model with hard-coded age 28 at line 39 | **DEFER — BLOCKED**. Do not implement | No validated method; a point estimate implies measurement precision that does not exist |
| **P2. Boundary and unit coach** — localized field errors and canonical values | PARTIAL. Numeric bounds exist; messages are English-only; no measurement conditions | **DEFER — BLOCKED**. Retain as requirement | Needs unit metadata, localized errors and boundary matrix |
| **P3. Result narrative** — primary result, why, status, limitation | PARTIAL. Static disclaimer and warning codes only; no typed narrative | **DEFER — BLOCKED**. Retain as requirement | Every sentence must cite an input or engine value |
| **P4. What-if for body weight** — scenarios and delta from same engine | NOT IMPLEMENTED | **REJECT for this tool cycle** | Scenarios would imply a predictive metabolic model; not required for descriptive output |
| **P5. Current-status panel from fat oxidation** — status versus validated range/goal | NOT IMPLEMENTED | **REJECT**. Superseded by descriptive output | The 20–55 g/hr reference range is unsourced; classification would be false authority |
| **P6. Measurement-aware layer** — metric/imperial labels, bounds, step, round-trip | PARTIAL. Weight conversion exists; VO2max and substrate values have no measurement context | **DEFER — BLOCKED**. Retain as requirement | Needs round-trip and slider/number tests; canonical value must not change |
| **P7. Bilingual/RTL result contract** — AR/EN copy, RTL, localized errors, stable IDs | PARTIAL. 13 AR/13 EN keys; zone codes remain English | **DEFER — BLOCKED**. Retain as requirement | Full locale matrix required |
| **P8. Visual summary** — labelled chart/table with alt text from engine values | NOT IMPLEMENTED | **REJECT for this tool cycle** | A chart of an unsupported point estimate adds false precision |
| **P9. Grounded AI explanation** — typed findings plus locale; consent and failure tests | NOT IMPLEMENTED. Raw envelope passed to `buildAiContext`; no consent or typed-findings guard | **DEFER — BLOCKED; current path is unsafe** | Do not ship AI output until result context and no-transfer boundary are approved |
| **P10. Cross-tool handoff to AI Body Composition Vision Engine (108)** — approved subset only, review before submit | NOT IMPLEMENTED | **REJECT for this tool cycle** | No platform contract; sensitive-context leakage risk |

## 2. Additional blockers specific to 079

- The engine hard-codes `maxHr = 220 - 28`; there is no age input, so the estimate is wrong for any user not aged 28.
- The reference range (20–55 g/hr) and confidence (0.72) are not sourced.
- Batch 17 is incomplete: `tool-236-restaurant-macro-navigator` and `bodyfat` have no R6 contract/pipeline.

## 3. Decision needed

Answer **D-4** and **D-5** in `owner-decision-request-2026-12-03.md` before any implementation. Until then every P-item is **NOT STARTED** and no status changes.
