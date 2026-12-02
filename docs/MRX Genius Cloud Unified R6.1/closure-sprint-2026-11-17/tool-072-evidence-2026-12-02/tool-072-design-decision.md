# Tool 072 — Design Decision

## Decision

Tool 072 is a **descriptive systemic-inflammation observation record**, not a calculator.

The legacy additive score was removed because no approved clinical model, source pack, threshold set or specialist sign-off exists. Replacing one unsourced score with another was rejected. The engine echoes the five entered values exactly and returns `NOT_AVAILABLE` for every clinical interpretation.

## Why this is not the old tool

| Legacy behaviour | Current behaviour |
|---|---|
| `10 + CRP + waist + sleep + lifestyle + joint pain` | No arithmetic; exact input record |
| 0–100 `Inflammation Score` | `inflammation_risk_score = NOT_AVAILABLE` |
| Low / moderate / high risk bands | `risk_band = NOT_AVAILABLE` |
| hs-CRP optimal/risk context | `crp_context = NOT_AVAILABLE` |
| Recommendations and warnings | `NOT_AVAILABLE` |
| Untested hs-CRP defaulted into a normal baseline | Missing hs-CRP remains `null` and displays `NOT_PROVIDED` |
| Reference range and confidence implied | `reference_range = null`, `confidence = null` |
| Auto-draft / persistence / AI | Removed; no storage, no AI, no health-data network call |
| `z.any()` contract | Strict Zod objects with unknown-key rejection |

## Scientific limits encoded in the UI

- Waist circumference is a body measurement, not a cytokine measurement.
- Sleep duration is a self-reported behaviour, not an inflammation marker.
- Smoking/heavy alcohol and joint pain are self-reports, not diagnoses.
- The form bounds are input guards only and are not reference ranges.
- The record cannot diagnose, stage or monitor systemic inflammation.
