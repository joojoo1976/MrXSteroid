# Tool 069 — Contract, Engine and Pipeline

## Record identity

- `record_id`: `detoxification-observation-record-v1`
- `claims_suppressed`: `15`
- Output schema: strict Zod object with all clinical outputs required.

## Contract

- `TOOL_069_EMPTY_DRAFT`: six blank fields, no defaults.
- `TOOL_069_FIELD_CONTRACT`: six ordered fields (four numeric, two boolean).
- Numeric parsing accepts ASCII digits, Arabic-Indic digits (`٠١٢٣٤٥٦٧٨٩`) and the Arabic decimal separator `٫`.
- Decimal fields reject more than two decimal places; integer fields reject decimals.
- Invalid numbers produce `INVALID` with field-level issues: `invalid_number`, `invalid_integer`, `too_many_decimals`, `out_of_range`, `schema_mismatch`.
- State mapping: `EMPTY`, `PARTIAL`, `INVALID`, `READY`; `READY` becomes `FULL` when an output exists and `DEGRADED` when it does not.

## Engine

`recordDetoxificationObservations` (alias `optimizeDetoxification`) validates with `DetoxificationInputSchema` and returns an exact copy of the six fields. There is no arithmetic and no branch that derives a clinical value.

## Pipeline

`runDetoxificationOptimizer` (alias `runDetoxification`) performs, in order:

1. Strict input guard.
2. Validated input guard.
3. Deterministic observation engine.
4. Full result schema guard.
5. Descriptive output guard (all six clinical outputs must be `NOT_AVAILABLE` with matching reasons; `reference_range` and `confidence` must be `null`; `dataQuality` must be `not_assessed`).
6. Canonical envelope guard.

`buildDetoxificationOutputFromResult` produces exactly 12 key findings:

| # | Key | Value |
| --- | --- | --- |
| 1 | `DAILY_WATER_LITERS` | observed value |
| 2 | `DAILY_FIBER_GRAMS` | observed value |
| 3 | `CRUCIFEROUS_SERVINGS_WEEK` | observed value |
| 4 | `ALCOHOL_DRINKS_WEEK` | observed value |
| 5 | `NAC_OR_GLUTATHIONE_SUPPORT` | observed value |
| 6 | `ORAL_COMPOUNDS_PRESENT` | observed value |
| 7 | `HEPATIC_SUPPORT_SCORE` | `NOT_AVAILABLE` |
| 8 | `SUPPORT_TIER` | `NOT_AVAILABLE` |
| 9 | `DETOX_BURDEN` | `NOT_AVAILABLE` |
| 10 | `CLINICAL_ASSESSMENT` | `NOT_AVAILABLE` |
| 11 | `RECOMMENDATIONS` | `NOT_AVAILABLE` |
| 12 | `CLINICAL_WARNINGS` | `NOT_AVAILABLE` |

## CSV

`buildDetoxificationCsv` emits 19 data rows with no header and a trailing newline: tool id, calculated at, six observations, record id, six clinical outputs, reference range, confidence, data quality and claims suppressed. `artifacts/tool-069-sample-export.csv` is the inspected sample.

## Guards tested

- Rejects `NaN`, infinities, out-of-range decimals, invalid integers and schema drift.
- Rejects an engine result that tries to supply a score, tier, burden, recommendation or warning.
- Rejects a descriptive result with a non-null reference range or confidence.
- Rejects an output with the wrong tool id, wrong finding count or an unexpected claim.
- The UI disables export until the record is complete; export is generated locally and is not persisted.
