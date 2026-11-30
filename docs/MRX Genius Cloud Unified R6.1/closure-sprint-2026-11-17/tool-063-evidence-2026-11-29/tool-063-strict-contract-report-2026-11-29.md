# Tool 063 — strict contract report (2026-11-29)

## Input contract

```ts
SuppressionInputSchema = z.object({
  weeks_on_cycle: z.number().int().min(0).max(104),
  reported_suppression_label: z.enum(['not_set','mild','moderate','severe']),
}).strict()
```

- No age, tier default, percentage, confidence or free-form clinical text.
- Unknown keys (including `age`, `percent`, `tier`) are rejected.
- Missing label is rejected; the UI always sends `not_set` until the user chooses.
- Empty string never reaches the schema; the contract parser keeps it EMPTY.
- A deliberate `0` is valid and stays `0`.

## Result contract

| Field | Type / value | Meaning |
|---|---|---|
| `weeks_on_cycle` | integer 0–104 | entered duration, echoed |
| `cycle_months` | finite 0–24, 1 decimal | weeks / 4.345 |
| `completed_8_week_blocks` | integer 0–13 | floor(weeks / 8) |
| `weeks_into_current_block` | integer 0–7 | weeks − 8 × blocks |
| `reported_suppression_label` | enum | user-selected word, echoed |
| `label_status` | `NOT_PROVIDED` or `SELF_REPORTED_NOT_CLINICALLY_VALIDATED` | label meaning |
| `formula_id` | `descriptive-cycle-timeline-v1` | arithmetic identity |
| `constants_id` | `none` | no clinical constants |

## Descriptive extension (strict)

| Field | Required value |
|---|---|
| `clinical_assessment` | `NOT_AVAILABLE` |
| `clinical_reason` | `NO_APPROVED_SUPPRESSION_MODEL` |
| `suppression_depth_pct` | `null` |
| `suppression_depth_reason` | `NO_APPROVED_SUPPRESSION_MODEL` |
| `recovery_months` | `null` |
| `recovery_reason` | `NO_APPROVED_RECOVERY_MODEL` |
| `tier_interpretation` | `NOT_AVAILABLE` |
| `tier_reason` | `SELF_REPORTED_LABEL_NOT_CLINICALLY_VALIDATED` |
| `individual_prediction` | `NOT_AVAILABLE` |
| `prediction_reason` | `NO_APPROVED_INDIVIDUAL_MODEL` |
| `pct_recommendation` | `NOT_AVAILABLE` |
| `pct_reason` | `NO_APPROVED_PCT_PROTOCOL` |
| `reference_range` | `null` |
| `claims_suppressed` | `14` |

Any number in `suppression_depth_pct`, any string in `recovery_months`, any
reference range or any non-null confidence fails the strict schema.

## Output envelope

- Exact toolId/slug, ISO timestamps, locale `ar|en`, unit system, free tier.
- Snapshot type `draft | submitted_snapshot | dashboard_projection` (type only;
  no persistence is performed by 063).
- Provenance unit `weeks`, confidence `null`, dataQuality `not_assessed`.
- Exactly eight key findings (four descriptive, four explicit NOT_AVAILABLE).
- SEO links from the registry.

## Tests

`lib/tools/schemas/tool-063-testicular-suppression-calculator.test.ts` — 10 tests:
valid input, missing label, unknown/age keys, boundaries, negatives/fractions,
unknown label, result shape, descriptive invariants, fabricated percentage
rejected, non-null confidence/range rejected.
