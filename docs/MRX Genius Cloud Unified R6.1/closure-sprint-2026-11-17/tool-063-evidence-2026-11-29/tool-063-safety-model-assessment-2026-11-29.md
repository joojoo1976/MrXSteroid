# Tool 063 — safety and model assessment (2026-11-29)

## Decision

**No approved model exists for testicular suppression depth, recovery duration,
tier assignment, age adjustment, PCT, fertility or an individual prediction.**
063 therefore performs descriptive duration arithmetic only and returns
`NOT_AVAILABLE` / `null` for every clinical field.

This is a scope decision, not a claim that the clinical questions are unimportant.

## Legacy model retired in full

| Legacy element | Baseline value | 063 disposition |
|---|---|---|
| Default cycle | 12 weeks | removed; field starts blank |
| Default tier | moderate | removed; `not_set` is not a tier result |
| Default age | 28 | removed; no age input |
| Mild suppression | 40% | deleted, not adjusted |
| Moderate suppression | 70% | deleted, not adjusted |
| Severe suppression | 90% | deleted, not adjusted |
| Per-8-week increase | +5% | deleted |
| Suppression ceiling | 95% | deleted |
| Recovery formula | months from cycle/tier/age | deleted |
| Confidence | implied | `null` |
| Reference range | implied | `null` |
| Auto-draft / dashboard | enabled | removed |
| AI context | enabled | removed |

No legacy percentage, month estimate or tier weight survives in the 063 source,
schemas, i18n, tests or export.

## Identified sources — none approved or used

| ID | Candidate source | Publisher | Use in 063 |
|---|---|---|---|
| S-063-01 | WHO laboratory manual for the examination and processing of human semen, 6th ed. (2021) | WHO | IDENTIFIED_NOT_APPROVED; not used |
| S-063-02 | AUA/ASRM male infertility guideline (2020, amended) | AUA / ASRM | IDENTIFIED_NOT_APPROVED; not used |
| S-063-03 | Endocrine Society testosterone therapy guideline (2018) | Endocrine Society | IDENTIFIED_NOT_APPROVED; not used |
| S-063-04 | EAU male hypogonadism guideline (2024) | EAU | IDENTIFIED_NOT_APPROVED; not used |
| S-063-05 | Product labeling for testosterone or gonadotropin products | regulators / manufacturers | IDENTIFIED_NOT_APPROVED; not used |
| S-063-06 | Local laboratory reference intervals | local laboratory | NOT_PROVIDED; no range exists |
| S-063-07 | Any suppression/recovery prediction paper | unverified | IDENTIFIED_NOT_APPROVED; not used |

Only the arithmetic definition is sourced: `months = weeks / 4.345` and
`blocks = floor(weeks / 8)`, evidence **E1**. The 4.345 constant is a calendar
conversion, not a biological coefficient.

## Mandatory null invariants

When a result is produced:

- `clinical_assessment = 'NOT_AVAILABLE'`
- `suppression_depth_pct = null`
- `recovery_months = null`
- `tier_interpretation = 'NOT_AVAILABLE'`
- `individual_prediction = 'NOT_AVAILABLE'`
- `pct_recommendation = 'NOT_AVAILABLE'`
- `reference_range = null`
- `provenance.confidence = null`
- `provenance.dataQuality = 'not_assessed'`
- `claims_suppressed = 14`

Any non-null clinical value fails the strict descriptive schema and the guarded
pipeline returns an error (DEGRADED in the UI).

## Forbidden behaviours verified absent

- No suppression percentage or band.
- No recovery months, date or probability.
- No diagnosis/exclusion of hypogonadism, suppression or infertility.
- No testosterone/LH/FSH inference.
- No fertility or sperm-production inference.
- No PCT protocol, dose, drug, taper or start date.
- No age rule, age input or age default.
- No personal default or empty→zero coercion.
- No reference range, confidence or risk score.
- No auto-draft, history, dashboard, session, cloud or AI transfer.

## Residual risk

- Users may still read the words “mild / moderate / severe” as medical levels.
  The UI labels them “self-reported”, states they are not confirmed levels, and
  never uses them in a calculation. Residual risk remains and is documented.
- The tool name itself (“Suppression Calculator”) may imply a model. The header
  badge and subtitle state “Descriptive only / No approved clinical model”.
- This is E3-local safety evidence. E4 deployment, clinical sign-off and owner
  acceptance are separate gates.
