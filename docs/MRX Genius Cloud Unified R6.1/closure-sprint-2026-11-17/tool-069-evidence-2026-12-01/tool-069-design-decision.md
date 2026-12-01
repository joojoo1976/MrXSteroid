# Tool 069 — Design Decision

## Decision

Tool 069 is a **descriptive self-report observation record**, not a hepatic detoxification assessment. It validates and echoes six user-supplied observations and returns explicit `NOT_AVAILABLE` clinical outputs.

## Why

1. The repository contains no approved hepatic support model, source pack, reference range or validated threshold set.
2. The R0 score combined a 20-point baseline with hydration, fiber, cruciferous and NAC points; none of those weights had an approved source.
3. The R0 tiers, alcohol penalties, zero-alcohol mandate, confidence values and mitigation priorities were product assumptions, not clinical evidence.
4. Presenting any of them as a score or recommendation would imply clinical assessment that this tool cannot support.
5. The approved fallback is to return an observation record and suppress all clinical claims as E0.

## Inputs

| Field | Type | Entry range | Meaning |
| --- | --- | --- | --- |
| `daily_water_liters` | decimal | 0.5–6 L | Self-reported daily water |
| `daily_fiber_grams` | decimal | 5–60 g | Self-reported daily fiber |
| `cruciferous_servings_week` | integer | 0–21 | Self-reported weekly cruciferous servings |
| `alcohol_drinks_week` | integer | 0–50 | Self-reported weekly alcoholic drinks |
| `takes_nac_or_glutathione_support` | boolean | yes/no | Self-reported supplement use |
| `oral_compounds_present` | boolean | yes/no | Self-reported oral compound use |

Entry ranges are data-entry limits only. They are not targets, normal ranges or clinical thresholds.

## Outputs

| Output | Value | Reason |
| --- | --- | --- |
| `hepatic_support_score` | `NOT_AVAILABLE` | `NO_APPROVED_HEPATIC_SUPPORT_MODEL` |
| `support_tier` | `NOT_AVAILABLE` | `NO_APPROVED_SUPPORT_TIER_MODEL` |
| `detox_burden` | `NOT_AVAILABLE` | `NO_APPROVED_DETOX_BURDEN_MODEL` |
| `clinical_assessment` | `NOT_AVAILABLE` | `NO_APPROVED_CLINICAL_MODEL` |
| `recommendations` | `NOT_AVAILABLE` | `NO_APPROVED_RECOMMENDATION` |
| `clinical_warnings` | `NOT_AVAILABLE` | `NO_APPROVED_WARNING_RULE` |
| `reference_range` | `null` | No approved range |
| `confidence` | `null` | No model to calibrate |
| `dataQuality` | `not_assessed` | No quality assessment performed |
| `claims_suppressed` | `15` | All E0 claims withheld |

## Engine behavior

- The engine validates the input and returns a deep copy of the six observations.
- It performs no scoring, arithmetic, weighting, tiering, thresholding, ranking, prediction or recommendation.
- The pipeline runs strict input, observation, descriptive, envelope and output guards.
- The canonical output contains exactly 12 key findings: six observed entries and six `NOT_AVAILABLE` clinical outputs.

## Explicitly out of scope

- No diagnosis, treatment, supplementation or alcohol advice.
- No "detox" claim, organ-function inference or phase 1/2/3 claim.
- No reference range, confidence, risk tier or mitigation priority.
- No AI, dashboard, cloud sync, auto-save, history or health API transfer.
- No claim of E4/E5 validation.
