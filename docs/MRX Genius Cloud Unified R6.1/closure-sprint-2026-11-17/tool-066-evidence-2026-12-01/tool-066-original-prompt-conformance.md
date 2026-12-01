# Tool 066 — Original R6.1 prompt conformance

## Required guarded pipeline

| Stage | 066 implementation | Evidence |
|---|---|---|
| Strict Input | Five fields only; E2 is optional context; symptom values are bounded; unknown keys rejected | `lib/tools/schemas/tool-066-estrogen-sensitivity-manager.ts`; schema tests 9/9 |
| Validated Input | Parser returns typed values or field errors; no empty-to-zero fallback; Arabic-Indic digits normalized | contract/UI tests; INVALID EN/AR screenshots |
| Deterministic Engine | Echoes E2, water, nipple, mood and libido; computes only the count of affected domains 0–4 | engine tests 6/6; pipeline tests 5/5 |
| Strict Result Schema | `sensitivity_pattern`, `sensitivity_score`, `e2_interpretation`, `e2_band`, `estrogen_status`, `clinical_assessment`, `individual_prediction`, `recommendation` are explicit N/A; range/confidence null | result schema; `browser-evidence.json` |
| Descriptive N/A Extension | Each N/A carries a reason; 17 claims C-066-01..17 recorded suppressed at E0 | `tool-066-...-contract.ts`; contract tests 13/13 |
| Canonical ToolOutput | Registry identity, units, provenance, findings, CSV and GENIUS boxes | adapter tests; batch tests 5/5 |

## Explicit exclusions honored

066 does **not** output or infer:

- a sensitivity pattern, high/normal/low classification or grade;
- a sensitivity score or weighted 0–20 total;
- an E2 band, target, reference range or interpretation;
- estrogen status, clinical assessment, urgency or diagnosis;
- an individual response prediction or symptom course;
- an aromatase-inhibitor, dose, titration or treatment recommendation;
- a confidence value or assessed data quality;
- AI transfer, AI explainer, auto-save, history, cloud storage or Bio-Dashboard snapshot.

E2 is optional context. It is echoed as `e2_level_pg_ml` or `NOT_RECORDED`; it is never interpreted. Symptom severities are recorded verbatim and are not summed or weighted. The only computed value is `symptom_domains_reported` (0–4).

## Surface

EN and AR routes, 129/129 dictionary parity, RTL layout, accessible labels/errors, local CSV, 12 GENIUS boxes with CORE-5 mapping, and 065/067 manual-re-entry links. No clinical model, source or approval was available, so clinical claims remain suppressed rather than implemented as pseudo-science.
