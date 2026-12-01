# Tool 064 — safety and model assessment (2026-11-30)

## Decision

**No approved model exists for spermatogenesis recovery, sperm production, fertility status, an individual timeline, HCG/age/sleep/training effects, a reference range or confidence.** 064 therefore performs descriptive duration arithmetic only and returns `NOT_AVAILABLE` / `null` for every clinical field.

This is a scope decision, not a claim that the clinical questions are unimportant.

## Legacy model retired in full

| Legacy element | Baseline value | 064 disposition |
|---|---|---|
| Default duration | 6 months | removed; field starts blank |
| Default age | 30 | removed; no age input |
| Default training | 4 hours/week | removed; no training input |
| Default sleep | 7 hours | removed; optional context only |
| Recovery base score | 30 / 55 / 75 | deleted, not adjusted |
| HCG bonus | +5 | deleted |
| Age ≥40 penalty | −10 | deleted |
| Sleep ≥7 bonus | +5 | deleted |
| 74-day rule | fixed window | deleted; 12-week calendar blocks only |
| Bands | early / recovering / recovered | deleted |
| Recommendations | wait / HCG / sleep / cap | deleted |
| Confidence | 0.8 | `null` |
| Reference range | 0–100 | `null` |
| Auto-draft / dashboard / AI | enabled | removed |

No legacy score, band, 74-day rule, recommendation or reference range survives in 064 source, schemas, i18n, tests or export.

## Identified sources — none approved or used

| ID | Candidate source | Publisher | Use in 064 |
|---|---|---|---|
| S-064-01 | WHO laboratory manual for the examination and processing of human semen, 6th ed. (2021) | WHO | IDENTIFIED_NOT_APPROVED; not used |
| S-064-02 | AUA/ASRM male infertility guideline (2020, amended) | AUA / ASRM | IDENTIFIED_NOT_APPROVED; not used |
| S-064-03 | Endocrine Society testosterone therapy guideline (2018) | Endocrine Society | IDENTIFIED_NOT_APPROVED; not used |
| S-064-04 | EAU male hypogonadism guideline (2024) | EAU | IDENTIFIED_NOT_APPROVED; not used |
| S-064-05 | Product labeling for testosterone or gonadotropin products | regulators / manufacturers | IDENTIFIED_NOT_APPROVED; not used |
| S-064-06 | Local laboratory semen-analysis reference intervals | local laboratory | NOT_PROVIDED; no range exists |
| S-064-07 | Any spermatogenesis recovery prediction paper | unverified | IDENTIFIED_NOT_APPROVED; not used |

Only the arithmetic definition is sourced: `weeks = months × 4.345`, `blocks = floor(weeks / 12)`, evidence **E1**. The 4.345 constant is a calendar conversion, not a biological coefficient.

## Mandatory null invariants

When a result is produced:

- `clinical_assessment = 'NOT_AVAILABLE'`
- `recovery_score = null`
- `fertility_status = 'NOT_AVAILABLE'`
- `spermatogenesis_stage = 'NOT_AVAILABLE'`
- `hcg_effect / age_effect / sleep_effect / training_effect = 'NOT_AVAILABLE'`
- `individual_prediction = 'NOT_AVAILABLE'`
- `recommendation = 'NOT_AVAILABLE'`
- `reference_range = null`
- `provenance.confidence = null`
- `provenance.dataQuality = 'not_assessed'`
- `claims_suppressed = 16`

Any non-null clinical value fails the strict descriptive schema and the guarded pipeline returns an error (DEGRADED in the UI).

## Forbidden behaviours verified absent

- No recovery score, band or percentage.
- No fertility diagnosis, semen-analysis inference or sperm-count estimate.
- No 74-day or other biological recovery deadline.
- No HCG, clomiphene, testosterone, PCT, dose, protocol or start date.
- No age, sleep, training or HCG rule applied to an individual.
- No personal default or empty→zero coercion.
- No reference range, confidence or risk score.
- No auto-draft, history, dashboard, session, cloud or AI transfer.

## Residual risk

- The tool name ("Optimizer") may imply a model. The header badge and subtitle state "Descriptive only / No approved fertility model".
- Users may read twelve-week blocks as biological phases. The UI and GENIUS copy state they are calendar-style counts, not a biological threshold.
- Sleep is offered as optional context but could be read as a fertility factor. The label and help text state it is self-reported context, is not assessed and does not change any result.
- This is E3-local safety evidence. E4 deployment, clinical sign-off and owner acceptance are separate gates.
