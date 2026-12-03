# Tool 077 — R5 Crosswalk (Read-Only)

**Tool:** `mrx.tool.077-nitric-oxide-optimizer`
**Baseline:** `dcc58096ce64c4315efcd080d23e76012bfa4d95`
**Evidence tier:** E3-local legacy tests only; no implementation started.
**Gate:** B38 requires **Batch 37 accepted**. B37 is blocked because Batch 36 has no owner acceptance.

## 1. R5 proposals P1–P10

| Proposal | Current state | Disposition | Reason |
| --- | --- | --- | --- |
| **P1. Formula evidence copilot** — versioned formula sheet plus `no_optimization_score`; every constant sourced with method, units, population and date | NOT IMPLEMENTED. Engine uses arbitrary weights at lines 38–76 and publishes no formula sheet | **DEFER — BLOCKED**. Do not implement | A score is not acceptable without an approved, sourced instrument. No source pack exists |
| **P2. Boundary and unit coach** — field-level validation and canonical values | PARTIAL. Enum and 0–7 bounds exist; English-only error, no localized field messages, no independent boundary matrix | **DEFER — BLOCKED**. Retain as requirement | Needs a typed error contract and min−1/min/max/max+1/NaN/Infinity cases |
| **P3. Result narrative** — primary result, why, status, limitation, every sentence anchored | PARTIAL. Static disclaimer only; score/band narrative is not a typed contract | **DEFER — BLOCKED**. Retain as requirement | Any narrative must cite engine/input values; no invented meaning |
| **P4. What-if for aerobic days** — side-by-side scenarios and delta from the same engine | NOT IMPLEMENTED | **REJECT for this tool cycle** | A scenario surface adds forecast-like interpretation with no validated model; not required for a descriptive screen |
| **P5. Current-status panel from the score** — status versus validated range/goal | NOT IMPLEMENTED | **REJECT**. Superseded by descriptive output | The score itself is unsupported; classifying a user against an unvalidated range would add false authority |
| **P6. Measurement-aware layer** — metric/imperial labels synchronized with values | PARTIAL. Reads global preference; no field-level unit metadata | **DEFER — BLOCKED**. Retain as requirement | Needs round-trip and slider/number tests; no unit applies to the existing enum/booleans except days |
| **P7. Bilingual/RTL result contract** — AR/EN copy, RTL, localized errors, stable IDs | PARTIAL. 14 AR/14 EN keys; band/status codes remain English IDs | **DEFER — BLOCKED**. Retain as requirement | Full locale matrix required; no English fragments in Arabic mode |
| **P8. Visual summary** — one labelled chart/table with alt text from engine values | NOT IMPLEMENTED | **REJECT for this tool cycle** | No validated quantity to chart; a chart would visually legitimize the score |
| **P9. Grounded AI explanation** — typed result findings plus locale; consent, provider-failure and adversarial tests | NOT IMPLEMENTED. The UI passes a raw envelope to `buildAiContext`; no consent or typed-findings guard | **DEFER — BLOCKED; current path is unsafe** | Do not ship any AI path until result context is typed and the no-transfer boundary is approved |
| **P10. Cross-tool handoff** — approved subset to a related tool with user review | NOT IMPLEMENTED | **REJECT for this tool cycle** | No approved platform contract; leaking sensitive context is an open risk |

## 2. Blocking conditions before any P-item can start

1. Owner decision on **Batch 36 acceptance** or a scoped waiver that expressly opens B37/B38.
2. Written scope that names Tool 077 and permits source changes.
3. Approved formula/source pack (or a decision that no score will be produced).
4. Approved persistence, AI-transfer and privacy boundary.
5. A reviewable Preview and an independent verification plan.

Until then every P-item is **NOT STARTED**; none is marked implemented, accepted or released.
