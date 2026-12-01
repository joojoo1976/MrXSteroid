# Tool 067 — architecture, schema, engine and pipeline

## Required pipeline

Strict Input → Validated Input → Descriptive Engine → Full Result Validation → Descriptive Validation → Canonical ToolOutput.

| Stage | File | Behaviour | Failure path |
|---|---|---|---|
| Strict input | lib/tools/schemas/tool-067-estrogen-balance-calculator.ts | z.object(...).strict(); finite numbers; T 100–3000 ng/dL; E2 5–250 pg/mL | Input safeParse failure → INVALID |
| Validated input | same schema | Only parsed data reaches the engine; no coercion of blank to zero | Throws before engine |
| Descriptive engine | lib/tools/engines/tool-067-estrogen-balance-calculator.ts | T pg/mL = T ng/dL x 10; Q = T pg/mL / E2 pg/mL; round 2 decimals; guard E2 <= 0 and non-finite | Guarded error |
| Full result validation | EstrogenBalanceResultSchema | Strict typed engine result; literal formula and constants ids | Pipeline failure → DEGRADED |
| Descriptive extension | EstrogenBalanceDescriptiveResultSchema | Adds literal N/A fields, null range/confidence, not_assessed quality, 17 suppressed claims | Validation failure → DEGRADED |
| Canonical output | EstrogenBalanceOutputSchema + createToolOutput | Envelope, provenance, nine findings, SEO links, tool id/slug | Output safeParse failure → DEGRADED |

## Input contract

- Fields: total_testosterone_ng_dl, estradiol_pg_ml.
- Both blank at first render; no default 600/30.
- Text parser accepts ASCII digits, Arabic-Indic digits ٠١٢٣٤٥٦٧٨٩ and Arabic decimal separator ٫.
- Rejects commas, multiple separators, more than two decimals, non-finite and out-of-bounds values with stable issue codes.
- Bounds are explicitly labelled entry guards, not reference ranges.

## Engine contract

- total_testosterone_pg_ml = total_testosterone_ng_dl × 10.
- same_unit_mass_concentration_quotient = total_testosterone_pg_ml ÷ estradiol_pg_ml, rounded to 2 decimals.
- quotient_unit = 'dimensionless'.
- formula_id = 'same-unit-mass-concentration-quotient-v1'.
- constants_id = 'ng_per_dl_to_pg_per_ml_x10'.
- claims_suppressed = 17.
- No threshold comparison, band assignment, warning generation, confidence, prediction or recommendation exists in the engine.

## Result contract

Literal fields:
- balance_classification = NOT_AVAILABLE
- optimal_ratio = NOT_AVAILABLE
- estrogen_status = NOT_AVAILABLE
- androgen_status = NOT_AVAILABLE
- clinical_warnings = NOT_AVAILABLE
- clinical_assessment = NOT_AVAILABLE
- individual_prediction = NOT_AVAILABLE
- recommendation = NOT_AVAILABLE
- reference_range = null
- confidence = null
- dataQuality = not_assessed

Reason fields:
- balance_reason = NO_APPROVED_BALANCE_MODEL
- clinical_reason = NO_APPROVED_CLINICAL_MODEL
- warnings_reason = NO_APPROVED_WARNING_RULE
- optimal_reason = NO_APPROVED_PHYSIOLOGICAL_RATIO

## Pipeline output

- toolId mrx.tool.067-estrogen-balance-calculator, slug tool-067-estrogen-balance-calculator.
- locale en/ar, unitSystem si, accessTier free, generatedAt from the request timestamp.
- snapshot with empty clinical fields and source manual.
- provenance: original T ng/dL, original E2 pg/mL, conversion factor, formula id, measurement method, recordedAt, timezone, confidence null, dataQuality not_assessed.
- keyFindings: 4 measured values + 5 explicit N/A (balance, optimal, warnings, recommendation, reference range).
- seoLinks built from the tool registry.

## Adapter

lib/tools/adapters/tool-067-estrogen-balance-calculator.ts is a thin wrapper around calculateBalanceOutput. It performs no math and no clinical logic.

## Failure behaviour

Any strict input/result/output parse failure is caught by the UI and rendered as DEGRADED with a stable message and no quotient. No partial numeric result is emitted on failure.
