# Tool 070 — Design Decision

## Decision

Tool 070 is a **descriptive self-report observation record**, not an oxidative-stress calculator. It validates and echoes six user-supplied observations and returns explicit `NOT_AVAILABLE` clinical outputs.

## Why

1. The repository contains no approved oxidative-stress model, redox biomarker, source pack, reference range or validated threshold set.
2. The R0 score combined a 10-point baseline with sleep, hard-training, smoking, diet, androgen and antioxidant points; none of those weights had an approved source.
3. The R0 0–100 range, 30/60 tiers, 25-point smoking penalty, 15-point antioxidant credit, confidence values and endothelial-risk warning were product assumptions, not clinical evidence.
4. Self-reported sleep, training, smoking, diet and androgen use cannot substitute for redox biomarker testing or clinical assessment.
5. The approved fallback is to return an observation record and suppress all clinical claims as E0.

## Inputs

| Field | Type | Entry range | Meaning |
| --- | --- | --- | --- |
| `sleep_hours_night` | decimal | 3–12 h/night | Self-reported usual sleep |
| `hard_training_hours_week` | decimal | 0–25 h/week | Self-reported hard training |
| `androgen_dose_mg_week` | decimal | 0–3,000 mg/week | Self-reported weekly androgen dose |
| `antioxidant_rich_servings_day` | decimal | 0–12 servings/day | Self-reported antioxidant-rich food servings |
| `smoker_or_vaper` | boolean | yes/no | Self-reported smoking or vaping |
| `high_sugar_ultraprocessed_diet` | boolean | yes/no | Self-reported diet pattern |

Entry ranges are data-entry limits only. They are not targets, normal ranges, safe-dose limits or clinical thresholds.

## Outputs

| Output | Value | Reason |
| --- | --- | --- |
| `oxidative_burden_score` | `NOT_AVAILABLE` | `NO_APPROVED_OXIDATIVE_STRESS_MODEL` |
| `burden_tier` | `NOT_AVAILABLE` | `NO_APPROVED_BURDEN_TIER_MODEL` |
| `redox_balance_assessment` | `NOT_AVAILABLE` | `NO_APPROVED_REDOX_MODEL` |
| `clinical_assessment` | `NOT_AVAILABLE` | `NO_APPROVED_CLINICAL_MODEL` |
| `recommendations` | `NOT_AVAILABLE` | `NO_APPROVED_RECOMMENDATION` |
| `clinical_warnings` | `NOT_AVAILABLE` | `NO_APPROVED_WARNING_RULE` |
| `reference_range` | `null` | No approved range |
| `confidence` | `null` | No model to calibrate |
| `dataQuality` | `not_assessed` | No quality assessment performed |
| `claims_suppressed` | `15` | All E0 claims withheld |

## Engine behavior

- The engine validates the input and returns a deep copy of the six observations.
- It performs no scoring, arithmetic, weighting, tiering, thresholding, ranking, prediction, redox inference or recommendation.
- The pipeline runs strict input, observation, descriptive, envelope and output guards.
- The canonical output contains exactly 12 key findings: six observed entries and six `NOT_AVAILABLE` clinical outputs.
- The local CSV export contains 19 rows and is generated only from a complete validated record.

## Explicitly out of scope

- No diagnosis, treatment, supplement, androgen, smoking-cessation or diet advice.
- No oxidative-stress score, burden tier, redox balance, endothelial risk or lab-value inference.
- No reference range, confidence, risk prediction or mitigation priority.
- No AI, dashboard, cloud sync, auto-save, history or health API transfer.
- No claim of E4/E5 validation.
