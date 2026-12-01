# Tool 071 — Contract, Engine and Pipeline

## Record identity

- `record_id`: `antioxidant-intake-observation-record-v1`
- `claims_suppressed`: `15`
- Output schema: strict Zod object with all clinical outputs required.

## Contract

- `TOOL_071_EMPTY_DRAFT`: blank numeric field and four unanswered boolean fields; no defaults.
- `TOOL_071_FIELD_CONTRACT`: one ordered decimal field followed by four ordered boolean fields.
- Numeric parsing accepts ASCII digits, Arabic-Indic digits (`٠١٢٣٤٥٦٧٨٩`) and the Arabic decimal separator `٫`.
- The numeric field rejects more than two decimal places and non-numeric text.
- Invalid numbers produce `INVALID` with field-level issues: `invalid_number`, `invalid_integer`, `too_many_decimals`, `out_of_range`, `schema_mismatch`.
- State mapping: `EMPTY`, `PARTIAL`, `INVALID`, `READY`; `READY` becomes `FULL` when an output exists and `DEGRADED` when it does not.

## Engine

`recordAntioxidantIntakeObservations` (alias `manageAntioxidants`) validates with `AntioxidantInputSchema` and returns an exact copy of the five fields plus the record id. There is no arithmetic and no branch that derives a clinical value.

## Pipeline

`runAntioxidantManager` (also exported as `calculateAntioxidantOutput`) performs, in order:

1. Strict input guard.
2. Validated input guard.
3. Deterministic observation engine.
4. Strict observation schema guard.
5. Full descriptive-result schema guard (all five clinical outputs must be `NOT_AVAILABLE` with matching reasons; `reference_range` and `confidence` must be `null`; `dataQuality` must be `not_assessed`).
6. Canonical envelope guard.

`buildAntioxidantOutputFromResult` produces exactly 10 key findings:

| # | Key | Value |
| --- | --- | --- |
| 1 | `FRUIT_VEG_SERVINGS` | observed value |
| 2 | `COQ10` | observed value |
| 3 | `VITAMIN_C_E` | observed value |
| 4 | `ZINC_SELENIUM` | observed value |
| 5 | `HIGH_OXIDATIVE_LIFESTYLE` | observed value |
| 6 | `ANTIOXIDANT_DEFENSE_SCORE` | `NOT_AVAILABLE` |
| 7 | `DEFENSE_TIER` | `NOT_AVAILABLE` |
| 8 | `KEY_RECOMMENDATIONS` | `NOT_AVAILABLE` |
| 9 | `WARNINGS` | `NOT_AVAILABLE` |
| 10 | `CLINICAL_ASSESSMENT` | `NOT_AVAILABLE` |

## CSV

`buildAntioxidantCsv` emits 17 key/value rows with no header and a trailing newline: tool id, calculated at, five observations, record id, five clinical outputs, reference range, confidence, data quality and claims suppressed. `artifacts/tool-071-sample-export.csv` is the inspected sample.

## Guards tested

- Rejects `NaN`, infinities, out-of-range decimals and schema drift.
- Rejects an engine result that tries to supply a score, tier, recommendation, warning or clinical assessment.
- Rejects a descriptive result with a non-null reference range or confidence.
- Rejects an output with the wrong tool id, wrong finding count or an unexpected claim.
- The UI disables export until the record is complete; export is generated locally and is not persisted.
