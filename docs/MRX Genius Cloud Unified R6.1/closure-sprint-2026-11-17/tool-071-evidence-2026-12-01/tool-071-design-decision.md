# Tool 071 — Design Decision

## Decision

Tool 071 is a **descriptive self-report observation record**, not an antioxidant calculator or clinical manager. It validates and echoes five user-supplied entries and returns explicit `NOT_AVAILABLE` clinical outputs.

## Why

1. The repository contains no approved antioxidant-defense model, nutrient biomarker, source pack, reference range or validated threshold set.
2. The R0 score combined a 15-point baseline with fruit/vegetable bands, CoQ10, vitamin C/E and zinc/selenium credits and a high-oxidative-lifestyle penalty; none of those weights had an approved source.
3. The R0 0–100 range, 40/75 tiers, supplement credits, 15-point penalty, recommendation strings, warnings and confidence values were product assumptions, not clinical evidence.
4. The R5 dossier records the formula status as **NOT RUN** and supplies no independent sourced golden case.
5. Self-reported food servings and supplement use cannot substitute for nutrient biomarker testing or clinical assessment.
6. The approved fallback is to return an observation record and suppress all clinical claims as E0.

## Inputs

| Field | Type | Entry range | Meaning |
| --- | --- | --- | --- |
| `daily_fruit_veg_servings` | decimal | 0–15 servings/day | Self-reported daily fruit and vegetable servings |
| `takes_coq10` | boolean | yes/no | Self-reported CoQ10 use |
| `takes_vitamin_c_e` | boolean | yes/no | Self-reported vitamin C or E use |
| `takes_zinc_selenium` | boolean | yes/no | Self-reported zinc or selenium use |
| `high_oxidative_lifestyle` | boolean | yes/no | Self-reported high-oxidative-lifestyle flag |

Entry ranges are data-entry limits only. They are not targets, nutrient reference intakes, safe-dose limits or clinical thresholds.

## Outputs

| Output | Value | Reason |
| --- | --- | --- |
| `antioxidant_defense_score` | `NOT_AVAILABLE` | `NO_APPROVED_ANTIOXIDANT_MODEL` |
| `defense_tier` | `NOT_AVAILABLE` | `NO_APPROVED_DEFENSE_TIER_MODEL` |
| `key_recommendations` | `NOT_AVAILABLE` | `NO_APPROVED_RECOMMENDATION` |
| `warnings` | `NOT_AVAILABLE` | `NO_APPROVED_WARNING_RULE` |
| `clinical_assessment` | `NOT_AVAILABLE` | `NO_APPROVED_CLINICAL_MODEL` |
| `reference_range` | `null` | No approved range |
| `confidence` | `null` | No model to calibrate |
| `dataQuality` | `not_assessed` | No quality assessment performed |
| `claims_suppressed` | `15` | All E0 claims withheld |

## Engine behavior

- The engine validates the input and returns an exact copy of the five observations plus the record id.
- It performs no scoring, arithmetic, weighting, tiering, thresholding, ranking, prediction, nutrient inference or recommendation.
- The pipeline runs strict input, observation, descriptive, envelope and output guards.
- The canonical output contains exactly 10 key findings: five observed entries and five `NOT_AVAILABLE` clinical outputs.
- The local CSV export contains 17 rows and is generated only from a complete validated record.

## Explicitly out of scope

- No diagnosis, treatment, supplement, dose, diet or lifestyle advice.
- No antioxidant-defense score, tier, nutrient status, oxidative-stress inference or lab-value interpretation.
- No reference range, confidence, risk prediction or mitigation priority.
- No AI, dashboard, cloud sync, auto-save, history or health API transfer.
- No claim of E4/E5 validation.
