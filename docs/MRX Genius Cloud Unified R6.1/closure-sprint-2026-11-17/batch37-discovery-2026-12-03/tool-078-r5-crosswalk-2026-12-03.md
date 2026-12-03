# Tool 078 — R5 Crosswalk (Read-Only)

**Tool:** `mrx.tool.078-endothelial-health-manager`
**Baseline:** `dcc58096ce64c4315efcd080d23e76012bfa4d95`
**Evidence tier:** E3-local legacy tests only; no implementation started.
**Gate:** B38 requires **Batch 37 accepted**. B37 is blocked because Batch 36 has no owner acceptance.

## 1. R5 proposals P1–P10

| Proposal | Current state | Disposition | Reason |
| --- | --- | --- | --- |
| **P1. Formula evidence copilot** — versioned formula sheet plus `endothelial_dysfunction_risk_score`; every constant sourced with method, units, population and date | NOT IMPLEMENTED. Engine uses arbitrary points at lines 34–82; no formula sheet | **DEFER — BLOCKED**. Do not implement | No approved instrument or source pack; a risk score is a clinical claim |
| **P2. Boundary and unit coach** — field-level validation and canonical values | PARTIAL. Numeric bounds exist, but messages are English-only and optional values have no measurement context | **DEFER — BLOCKED**. Retain as requirement | Needs localized errors, unit-system metadata and boundary matrix |
| **P3. Result narrative** — primary result, why, status, limitation | PARTIAL. Static disclaimer plus warning codes; no typed narrative | **DEFER — BLOCKED**. Retain as requirement | Every sentence must cite an input or engine value |
| **P4. What-if for SBP** — scenarios and delta from same engine | NOT IMPLEMENTED | **REJECT for this tool cycle** | Scenario output would imply a predictive vascular model that does not exist |
| **P5. Current-status panel from risk score** — status versus validated range | NOT IMPLEMENTED. Current code already mislabels a 0–100 score against a 0–25 reference range | **REJECT**. Superseded by descriptive output | The score and range are not validated; classification would be false precision |
| **P6. Measurement-aware layer** — metric/imperial labels synchronized | PARTIAL. Global preference is read; no field-level conversion metadata for glucose/CRP/BP | **DEFER — BLOCKED**. Retain as requirement | Needs round-trip tests and explicit units per analyte |
| **P7. Bilingual/RTL result contract** — AR/EN copy, RTL, localized errors, stable IDs | PARTIAL. 11 AR/11 EN keys; band codes remain English | **DEFER — BLOCKED**. Retain as requirement | Full locale matrix; no English fragments in Arabic mode |
| **P8. Visual summary** — labelled chart/table with alt text from engine values | NOT IMPLEMENTED | **REJECT for this tool cycle** | No validated quantity to chart; visual risk bands would imply causality |
| **P9. Grounded AI explanation** — typed findings plus locale; consent and failure tests | NOT IMPLEMENTED. Raw envelope is passed to `buildAiContext`; no consent or typed-findings guard | **DEFER — BLOCKED; current path is unsafe** | Do not ship AI output until the no-transfer boundary and typed result context are approved |
| **P10. Cross-tool handoff to Nitric Oxide Optimizer (077)** — approved subset only, user review before submit | NOT IMPLEMENTED | **REJECT for this tool cycle** | No approved platform contract; sensitive-context leakage is an open risk |

## 2. Blocking conditions before any P-item can start

1. Owner decision on **Batch 36 acceptance** or a scoped waiver that expressly opens B37/B38.
2. Written scope naming Tool 078 and permitting source changes.
3. Approved instrument or a decision to remove the score and emit observations only.
4. Correction of the 0–100 score / 0–25 reference-range contradiction.
5. Approved persistence, AI-transfer and privacy boundary; reviewable Preview.

Until then every P-item is **NOT STARTED**; none is marked implemented, accepted or released.
