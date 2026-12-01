# Tool 057 — R5 Proposal Reconciliation (R6)

The R5 dossier proposed ten changes. Each is either implemented, deliberately declined with a reason, or deferred to an open gate. Nothing is silently dropped, and a deferred proposal is **not** counted as delivered.

| Proposal | R5 state | R6.1 decision | Evidence | Residual gap |
| --- | --- | --- | --- | --- |
| **P1** Formula evidence copilot | NOT IMPLEMENTED | **IMPLEMENTED (engine + register)** — sourced equation, versioned constants id, independent goldens, retired-model comparison | engine 10/10; `tool-057-formula-constants-register-2026-11-27.md` | bibliographic verification is `PENDING_D_C4`; no AI copilot |
| **P2** Boundary and unit coach | NOT IMPLEMENTED | **IMPLEMENTED** — per-field messages, min/max, NaN/Infinity/blank refusals, localized | component INVALID test; contract 17/17 | none |
| **P3** Result narrative | PARTIAL | **IMPLEMENTED as typed contract** — primary result, formula, assumptions, limitations, `NOT_AVAILABLE` clinical line, no free prose generated | pipeline 9/9; descriptive schema literals | no AI narrative (intentionally) |
| **P4** What-if scenario | NOT IMPLEMENTED | **IMPLEMENTED** — recomputes from the same engine, shows delta, labels it a scenario, no forecast | genius what-if tests | single-field scenario only |
| **P5** Current-status panel | NOT IMPLEMENTED | **DECLINED (gate D-CLIN)** — a status against an unapproved range would invent a classification; the panel shows the estimate + explicit NOT_AVAILABLE instead | component safety test | needs approved reference range |
| **P6** Measurement-aware albumin | PARTIAL | **IMPLEMENTED** — explicit `g/dL` input contract, `×10` to `g/L` inside the engine, no hidden preference switching, label/step/bounds declared | contract 17/17; i18n parity | no imperial alternative for albumin (g/dL is the lab convention) |
| **P7** Bilingual/RTL result contract | PARTIAL | **IMPLEMENTED** — 141 keys/locale, typed claim labels, RTL surface, LTR numbers, no English leakage in AR | i18n 7/7; AR component tests | clinical copy still pending specialist approval |
| **P8** Visual summary | NOT IMPLEMENTED | **DECLINED with reason** — the result is two scalars; a chart would imply a trend/time axis that does not exist. The hero figure + two KPI boxes are the visual summary. | genius box 1/2 tests | none |
| **P9** Grounded AI explanation | NOT IMPLEMENTED | **DEFERRED** — no AI provider is allowed in this cycle; no consent flow, no eval harness, no cost budget. The capability contract states CANNOT. | `TOOL_057_CAPABILITY` | needs provider + consent + evals (SPEC-R6.1-4) |
| **P10** Cross-tool handoff | NOT IMPLEMENTED | **IMPLEMENTED as manual hand-off** — links to 058 and 015, freshness/stale rule, no prefill, no auto-submit, no data crossing | genius hand-off test | prefill would need an approved field-level contract |

## Scoring consequence

- Implemented: P1, P2, P3, P4, P6, P7, P10 (7/10).
- Declined with a defensible reason: P5 (unsafe without D-CLIN), P8 (misleading visual).
- Deferred: P9 (AI gates).
- P5 and P9 are recorded as open items in the ledger, not as passes.
