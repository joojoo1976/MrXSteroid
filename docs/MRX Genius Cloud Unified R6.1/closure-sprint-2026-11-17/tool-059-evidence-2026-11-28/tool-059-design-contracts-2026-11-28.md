# Tool 059 — R6.1 Design and Contracts

## 1. Scope sentence

Tool 059 displays four self-reported context values and computes one arithmetic
description: weekly sleep hours below a stated 7 h/night reference. It does not
measure androgen receptors and does not produce a receptor score, band,
recommendation, dose, cycle or clinical assessment.

## 2. Input contract

Schema: `ReceptorContextInputSchema` in
`lib/tools/schemas/tool-059-androgen-receptor-optimizer.ts`. Object is
`.strict()`; all four keys are required; no defaults.

| API key | UI field | Type | Unit | Min | Max | Step | Visible | Slider |
|---|---|---|---|---|---|---|---|---|
| `training_days_per_week` | training days | number | days/week | 0 | 7 | 1 | always | no |
| `sleep_hours` | average sleep | number | h/night | 0 | 14 | 0.5 | always | no |
| `weeks_since_last_break` | weeks since break | number | weeks | 0 | 104 | 1 | always | no |
| `current_cycle_week` | current cycle week | number | week | 0 | 52 | 1 | always | no |

Rejection rules: missing key, extra key, non-number, `NaN`, `Infinity`,
non-finite and out-of-range values. The UI parser accepts only plain decimal
text (`^\d+(\.\d+)?$`); it does not accept exponent notation, hex, signs or
locale separators.

Slider rationale: all four values are exact self-reports. A slider would imply a
precision and a range that the evidence does not support; `slider: false` and
`data-r6-slider="false"` are explicit.

## 3. Result contract

`ReceptorContextResultSchema` is `.strict()` and carries:

| Field | Type | Meaning |
|---|---|---|
| four echoed inputs | number | exactly what the user entered |
| `sleep_debt_hours_per_week` | number | `max(0, 49 − sleep_hours×7)` |
| `formula_id` | literal `context-descriptive-v1` | versioned contract |
| `constants_id` | literal `sleep-reference-7h` | versioned reference |
| `claims_suppressed` | literal `7` | makes claim retirement auditable |

`ReceptorContextDescriptiveResultSchema` extends the result with:

| Field | Literal | Reason |
|---|---|---|
| `receptor_activity` | `NOT_AVAILABLE` | `UNMEASURABLE_RECEPTOR_SENSITIVITY` |
| `clinical_assessment` | `NOT_AVAILABLE` | `PENDING_D_C4_D_CLIN` |
| `reference_range` | `null` | no approved range |

No field named `score`, `band`, `recommendations`, `confidence` or
`percentile` exists in the result.

## 4. UI state contract

| State | Trigger | Primary value | GENIUS-12 |
|---|---|---|---|
| `EMPTY` | no non-empty field | none | boxes render explicit empty copy |
| `PARTIAL` | 1–3 valid fields | none; remaining count | boxes show what is known |
| `INVALID` | non-numeric or out-of-range field | none; field error | boxes remain explanatory |
| `FULL` | 4 valid fields and pipeline `ok` | sleep debt + `NOT_AVAILABLE` receptor | all 12 boxes |
| `DEGRADED` | 4 valid fields but pipeline/schema fails | none | 12 boxes, unavailable result |

No state auto-saves, auto-submits or transfers data.

## 5. ToolOutput envelope

Built by `createToolOutput` with registry identity and `isToolOutput` guard.

- `provenance.source: 'manual'`
- `provenance.confidence: null`
- `provenance.dataQuality: 'not_assessed'`
- `provenance.unit: 'h/week'`
- `provenance.measurementMethod`: descriptive arithmetic, not a receptor or
  clinical measurement.
- `snapshotType: 'draft'` only; no dashboard projection or submitted snapshot.
- `keyFindings`: `SLEEP_DEBT` (info) and `RECEPTOR_ACTIVITY =
  NOT_AVAILABLE` (important). No receptor score finding.

## 6. Error contract

| Code | Meaning | UI |
|---|---|---|
| `required` | field missing when a result is requested | localized error |
| `invalid_number` | text is not a plain finite decimal | localized error |
| `out_of_range` | outside declared bounds | localized error |
| `schema_mismatch` | Zod rejected an otherwise complete object | localized error |

Errors do not produce a fallback result, a zero, an average or a previous value.

## 7. Exports

CSV contains tool id, calculation timestamp, four inputs, sleep debt, receptor
activity `NOT_AVAILABLE`, clinical assessment `NOT_AVAILABLE`, reference range
`NOT_AVAILABLE`. Cells are escaped. Filename:
`tool-059-androgen-receptor-optimizer.csv`.

## 8. Explicit non-contracts

- No persistence key, no draft endpoint, no dashboard commit, no AI context.
- No unit conversion; values are count/time, not mass or volume.
- No reference range, percentile, severity, risk or prognosis.
- No recommendation generator, dose table, cycle plan or supplement list.
