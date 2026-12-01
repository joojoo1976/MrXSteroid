# Tool 064 — strict contract report (2026-11-30)

## Input contract

```ts
SpermTimelineInputSchema = z.object({
  months_since_last_cycle: z.number().min(0).max(36),
  reported_sleep_hours: z.number().min(0).max(14).nullable(),
}).strict()
```

- Exactly two keys. No age, HCG, training, score, confidence or free-form clinical text.
- Unknown keys (including `age`, `hcg_used`, `weekly_training_hours`) are rejected.
- Sleep is optional; the parser sends `null` when blank. It is never used in arithmetic.
- Empty strings never reach the schema; the contract parser keeps them EMPTY.
- A deliberate `0` is valid and stays `0`.
- Decimal text accepts up to two decimals and Arabic-Indic digits / U+066B.

## Engine result contract

| Field | Type / value | Meaning |
|---|---|---|
| `months_since_last_cycle` | finite 0–36 | entered duration, echoed |
| `cycle_weeks` | finite 0–157, 1 decimal | months × 4.345 |
| `completed_12_week_blocks` | integer 0–13 | floor(weeks / 12) |
| `weeks_into_current_block` | finite 0–12, 1 decimal | weeks − 12 × blocks, rollover-safe |
| `reported_sleep_hours` | number 0–14 or null | self-reported context |
| `sleep_context_status` | `NOT_PROVIDED` / `SELF_REPORTED_NOT_CLINICALLY_ASSESSED` | context meaning |
| `formula_id` | `descriptive-cycle-free-timeline-v1` | arithmetic identity |
| `constants_id` | `none` | no clinical constants |

The result schema is strict: a recovery score, band, recommendation, percentage, reference range or confidence fails validation.

## Descriptive extension (strict)

| Field | Required value |
|---|---|
| `clinical_assessment` | `NOT_AVAILABLE` |
| `clinical_reason` | `NO_APPROVED_SPERM_PRODUCTION_MODEL` |
| `recovery_score` | `null` |
| `recovery_reason` | `NO_APPROVED_RECOVERY_MODEL` |
| `fertility_status` | `NOT_AVAILABLE` |
| `fertility_reason` | `NO_APPROVED_FERTILITY_MODEL` |
| `spermatogenesis_stage` | `NOT_AVAILABLE` |
| `stage_reason` | `NO_APPROVED_SPERMATOGENESIS_MODEL` |
| `hcg_effect` / `age_effect` / `sleep_effect` / `training_effect` | `NOT_AVAILABLE` + reason |
| `individual_prediction` | `NOT_AVAILABLE` + reason |
| `recommendation` | `NOT_AVAILABLE` + reason |
| `reference_range` | `null` |
| `claims_suppressed` | `16` (literal) |

## Sixteen suppressed claims

The claim registry records each legacy statement as E0 / suppressed / no source:

1. recovery score 85 from 30/55/75 + adjustments;
2. 74-day spermatogenesis deadline;
3. HCG +5 effect;
4. age −10 effect;
5. sleep +5 effect;
6. training cap recommendation;
7. early/recovering/recovered bands;
8. fertility or infertility diagnosis/exclusion;
9. semen-analysis inference (count/motility/morphology);
10. drug, HCG, clomiphene, testosterone or PCT recommendation;
11. 0–100 reference range;
12. confidence 0.8;
13. recovery proof or date;
14. urgency/triage advice;
15. auto-storage or AI analysis;
16. individualized "optimizer" prediction.

`TOOL_064_SOURCES = []`; the only sourced item is the E1 arithmetic conversion in `TOOL_064_FORMULA_SOURCES`.

## Output envelope

- Exact `toolId` / `toolSlug` / category, ISO timestamps, locale `ar|en`, unit system, free tier.
- Snapshot type `draft | submitted_snapshot | dashboard_projection` (type only; 064 performs no persistence).
- Provenance unit `months`, confidence `null`, dataQuality `not_assessed`.
- Exactly nine key findings: arithmetic fields plus `RECOVERY_SCORE` and `FERTILITY_STATUS` explicitly `NOT_AVAILABLE`.
- SEO links from the registry.

## Negative tests

- `age`, `hcg_used` and `weekly_training_hours` rejected.
- `-1`, `36.1` and `14.5` sleep rejected.
- `Infinity` and missing months rejected.
- A numeric recovery score and a non-null reference range rejected.
- The retired `recovery_score`, `band` and `recommendations` properties are absent from the engine result.
