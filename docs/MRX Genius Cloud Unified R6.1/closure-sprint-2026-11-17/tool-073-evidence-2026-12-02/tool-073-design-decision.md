# Tool 073 — Design Decision Record

Tool: `mrx.tool.073-immune-system-optimizer`  
Baseline: `e17e03c412020d8e8f1103029e22f46d81d573c3`  
Decision date: 2026-12-02

## Decision

The tool is a **descriptive immune observation record**, not an immunity score. It records exactly what the user enters and returns every clinical conclusion as `NOT_AVAILABLE`.

## Why the legacy score is retired

The legacy engine started every person at an unshown **+20** and added weighted points for vitamin D, sleep, training strain, zinc/vitamin C and infection history, then mapped the total to `compromised`, `moderate` or `robust`.

The central defect was the untested-vitamin-D branch: an empty vitamin D field received **+15**, so a person who supplied no laboratory value could move from an empty record to a favourable band. The score therefore converted missing evidence into an apparently positive clinical conclusion.

No approved immunity model, validated weights, reference range, band thresholds, confidence calibration or clinical action thresholds exist in the repository. The score, bands, vitamin-D context, targeted priorities, warnings and clinical assessment are therefore suppressed rather than re-weighted.

## Behaviour

- Five entries: optional serum 25(OH)D (ng/mL), average sleep (hours/night), training strain level, recurrent upper-respiratory infections (yes/no), zinc or vitamin C intake (yes/no).
- Required entries are sleep, strain and both yes/no reports. Vitamin D is optional and remains `null` when not supplied.
- No default value, neutral substitution or hidden baseline is applied to any field.
- Every entered value is echoed exactly. No arithmetic, scoring, banding, imputation or inference is performed.
- `EMPTY`, `PARTIAL`, `INVALID`, `FULL` and `DEGRADED` are distinct UI states. `EMPTY` is never rendered as zero.
- Arabic-Indic digits and the Arabic decimal separator are accepted by the parser; invalid, over-precise and out-of-range values fail closed.
- The canonical CSV has 18 rows and writes `NOT_PROVIDED` for an omitted vitamin D, `NOT_AVAILABLE` for suppressed conclusions, `NOT_ASSESSED` for confidence and `not_assessed` for data quality.

## Pipeline

`Strict Input → Validated Input → Deterministic Engine → Full Result Validation → Descriptive Validation → Canonical ToolOutput`

Any failure returns `{ ok: false, error }`. A raw engine result is never returned to the UI.

## Evidence position

All sixteen legacy claims are E0 and suppressed. The only source in the contract is the E1 record definition. This decision removes an unsafe conclusion; it does **not** establish that the remaining record is clinically validated.

## Owner constraints honoured

- Reports were not moved without code, code was not moved without tests and evidence, and no earlier history was deleted.
- The medical engine, equations and ranges were examined before any replacement was written.
- No deploy, database, migration, RLS or Supabase action was performed.
