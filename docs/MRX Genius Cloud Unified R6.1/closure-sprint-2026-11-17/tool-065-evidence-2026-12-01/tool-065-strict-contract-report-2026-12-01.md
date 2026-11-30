# Tool 065 — strict contract report (2026-12-01)

## Input contract

```ts
TestosteroneExposureInputSchema = z.object({
  testosterone_mg_per_dose: z.number().finite().min(1).max(500),
  doses_per_week: z.number().finite().min(0.5).max(14),
}).strict()
```

- Exactly two keys. No body fat, aromatase inhibitor, age, E2, confidence or free-form clinical text.
- Unknown keys are rejected by `.strict()`.
- Both fields are required; a blank field keeps the draft EMPTY or PARTIAL and never reaches the schema.
- Empty strings never reach the schema; the contract parser keeps them empty.
- A deliberate value below the minimum (including zero) is INVALID, not coerced.
- Decimal text accepts up to two decimals and Arabic-Indic digits / U+066B.

## Parser and draft contract

| Input | State |
|---|---|
| both blank | EMPTY |
| one blank, one valid | PARTIAL |
| any invalid / too-precise / out-of-range | INVALID with field issue |
| both valid | READY → FULL if output exists, else DEGRADED |

Bounds: dose 1–500 mg per administration; frequency 0.5–14 per week. More than two decimals is `too_many_decimals`; non-numeric is `invalid_number`; outside the bound is `out_of_range`.

## Engine result contract

| Field | Type / value | Meaning |
|---|---|---|
| `testosterone_mg_per_dose` | finite 1–500 | entered dose, echoed |
| `doses_per_week` | finite 0.5–14 | entered frequency, echoed |
| `weekly_testosterone_mg` | finite 0–7000, 1 decimal | dose × frequency |
| `daily_average_testosterone_mg` | finite 0–1000, 1 decimal | weekly ÷ 7 |
| `formula_id` | `descriptive-weekly-exposure-v1` | arithmetic identity |
| `constants_id` | `none` | no clinical constants |

The result schema is strict: an E2 estimate, aromatization rate, band, recommendation, reference range or confidence fails validation.

## Descriptive extension (strict)

| Field | Required value |
|---|---|
| `clinical_assessment` | `NOT_AVAILABLE` |
| `clinical_reason` | `NO_APPROVED_AROMATIZATION_MODEL` |
| `e2_estimate` | `null` |
| `e2_reason` | `NO_APPROVED_E2_MODEL` |
| `aromatization_rate` | `NOT_AVAILABLE` |
| `rate_reason` | `NO_APPROVED_AROMATIZATION_MODEL` |
| `e2_band` | `NOT_AVAILABLE` |
| `band_reason` | `NO_APPROVED_E2_BAND` |
| `ai_effect` / `body_fat_effect` | `NOT_AVAILABLE` + reason |
| `individual_prediction` | `NOT_AVAILABLE` + reason |
| `recommendation` | `NOT_AVAILABLE` + reason |
| `reference_range` | `null` |
| `claims_suppressed` | `16` (literal) |

## Sixteen suppressed claims

The claim registry records each legacy statement as E0 / suppressed / no source:

1. E2 = dose × (0.15 + body-fat / 200).
2. Body fat has a known linear aromatization coefficient.
3. Weekly testosterone predicts estradiol linearly and individually.
4. Anastrozole 0.5 mg × 0.75.
5. Anastrozole 1 mg × 0.5.
6. Letrozole 2.5 mg × 0.35.
7. Inhibitor overtitration can be flagged from an estimate.
8. E2 below 20 pg/mL is a low band.
9. E2 20–75 pg/mL is a normal band.
10. E2 above 75 pg/mL is a high band.
11. Above 75 pg/mL proves elevation or requires action.
12. A 20–75 pg/mL range applies to every user.
13. Confidence 0.8 or 0.7 can be attached.
14. Individual estradiol response or symptoms can be predicted.
15. Default 200 mg/week and 15% body fat are safe starting values.
16. History, auto-draft, dashboard, AI analysis or cloud transfer may be used.

`TOOL_065_SOURCES = []`; the only sourced item is the E1 arithmetic definition in `TOOL_065_FORMULA_SOURCES`.

## Output envelope

- Exact `toolId` / `toolSlug` / category, ISO timestamps, locale `ar|en`, unit system, free tier.
- Snapshot type `draft | submitted_snapshot | dashboard_projection` (type only; 065 performs no persistence).
- Provenance unit `mg/week`, confidence `null`, dataQuality `not_assessed`.
- Exactly nine key findings: dose, frequency, weekly, daily, clinical, E2, rate, band, recommendation.
- SEO links from the registry.

## CSV

`buildExposureCsv` writes 20 rows: tool id, timestamp, both inputs, both arithmetic outputs, six N/A fields, reference/confidence/data quality, formula id, claim count and unit. It is local and gated on a valid result.

## Negative tests

- body-fat, aromatase-inhibitor, age and E2 keys are rejected.
- `0` dose, `501` dose, `0` frequency, `14.5` frequency and `6.253` dose are rejected.
- `Infinity` and missing fields are rejected.
- A numeric E2 estimate and a non-null reference range fail the descriptive schema.
- The retired E2/band/recommendation properties are absent from the engine result.

