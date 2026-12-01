# Tool 070 — Contract, Engine and Pipeline

## Record identity

- `record_id`: `oxidative-stress-observation-record-v1`
- `claims_suppressed`: `15`
- Output schema: strict Zod object with all clinical outputs required.

## Contract

- `TOOL_070_EMPTY_DRAFT`: six blank fields, no defaults.
- `TOOL_070_FIELD_CONTRACT`: six ordered fields (four numeric, two boolean).
- Numeric parsing accepts ASCII digits, Arabic-Indic digits (`٠١٢٣٤٥٦٧٨٩`) and the Arabic decimal separator `٫`.
- Numeric fields reject more than two decimal places and non-numeric text.
- Invalid numbers produce `INVALID` with field-level issues: `invalid_number`, `invalid_integer`, `too_many_decimals`, `out_of_range`, `schema_mismatch`.
- State mapping: `EMPTY`, `PARTIAL`, `INVALID`, `READY`; `READY` becomes `FULL` when an output exists and `DEGRADED` when it does not.

## Engine

`recordOxidativeStressObservations` (alias `calculateOxidativeStress`) validates with `OxidativeStressInputSchema` and returns an exact copy of the six fields. There is no arithmetic and no branch that derives a clinical value.

## Pipeline

`runOxidativeStressCalculator` (alias `runOxidativeStress`) performs, in order:

1. Strict input guard.
2. Validated input guard.
3. Deterministic observation engine.
4. Full result schema guard.
5. Descriptive output guard (all six clinical outputs must be `NOT_AVAILABLE` with matching reasons; `reference_range` and `confidence` must be `null`; `dataQuality` must be `not_assessed`).
6. Canonical envelope guard.

`buildOxidativeStressOutputFromResult` produces exactly 12 key findings:

| # | Key | Value |
| --- | --- | --- |
| 1 | `SLEEP_HOURS` | observed value |
| 2 | `HARD_TRAINING_HOURS` | observed value |
| 3 | `ANDROGEN_DOSE` | observed value |
| 4 | `ANTIOXIDANT_SERVINGS` | observed value |
| 5 | `SMOKER_OR_VAPER` | observed value |
| 6 | `HIGH_SUGAR_DIET` | observed value |
| 7 | `OXIDATIVE_BURDEN_SCORE` | `NOT_AVAILABLE` |
| 8 | `BURDEN_TIER` | `NOT_AVAILABLE` |
| 9 | `REDOX_BALANCE` | `NOT_AVAILABLE` |
| 10 | `CLINICAL_ASSESSMENT` | `NOT_AVAILABLE` |
| 11 | `RECOMMENDATIONS` | `NOT_AVAILABLE` |
| 12 | `CLINICAL_WARNINGS` | `NOT_AVAILABLE` |

## CSV

`buildOxidativeStressCsv` emits 19 data rows with no header and a trailing newline: tool id, calculated at, six observations, record id, six clinical outputs, reference range, confidence, data quality and claims suppressed. `artifacts/tool-070-sample-export.csv` is the inspected sample.

## Guards tested

- Rejects `NaN`, infinities, out-of-range decimals and schema drift.
- Rejects an engine result that tries to supply a score, tier, redox assessment, recommendation or warning.
- Rejects a descriptive result with a non-null reference range or confidence.
- Rejects an output with the wrong tool id, wrong finding count or an unexpected claim.
- The UI disables export until the record is complete; export is generated locally and is not persisted.
