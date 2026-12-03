# Tool 075 — R2 Contract

## Input

`ArterialHealthInputSchema` is a strict object.

| Field | Required | Rule |
| --- | --- | --- |
| `systolic_mmhg` | yes | finite number, 70–240 |
| `diastolic_mmhg` | yes | finite number, 40–150 |
| `age` | no | integer, 20–90; unscored |
| `smoker` | no | boolean; unscored |
| `total_cholesterol_mg_dl` | no | finite number, 100–500 |
| `hdl_mg_dl` | no | finite number, 10–150 |
| `triglycerides_mg_dl` | no | finite number, 30–1000 |

Cross-field rule: systolic must be strictly greater than diastolic. Equal or reversed values are rejected, never clamped. Unknown keys, including `heart_rate_bpm`, `arterial_risk_score`, `stiffness_risk_band`, `aiContext` and `history`, are rejected by `.strict()`.

## Observation

The observation is the exact validated input plus `record_id: 'arterial-health-reading-v1'`. No value is rounded or transformed before the engine.

## Result

The result contains:

- exact input echo for every supplied field and `null` for every omitted optional field;
- `category`, `pulse_pressure`, `mean_arterial_pressure`, `tc_to_hdl_ratio`, `tg_to_hdl_ratio`, `follow_up_needed`;
- literal `NOT_AVAILABLE` for arterial score, stiffness band, lipid interpretation, diagnosis, clinical assessment and emergency determination, each with a reason code;
- `reference_range: null`, `confidence: null`, `dataQuality: 'not_assessed'`;
- `claims_suppressed: 10`.

`ArterialHealthResultSchema` and `ArterialHealthOutputSchema` are strict. A numeric arterial score, a stiffness band enum or any extra key fails validation.

## Failure

The pipeline returns `{ ok: false, error }` for invalid input, failed observation validation, failed result validation or a failed envelope guard. It never passes a raw engine object to the UI.
