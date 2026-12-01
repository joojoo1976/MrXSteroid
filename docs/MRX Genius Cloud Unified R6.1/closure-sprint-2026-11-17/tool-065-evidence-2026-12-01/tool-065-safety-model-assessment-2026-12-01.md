# Tool 065 — safety and model assessment (2026-12-01)

## Decision

**No approved model exists for estradiol estimation, aromatization rate, E2 bands, aromatase-inhibitor effect, body-fat effect, individual response, reference range or confidence.** 065 therefore performs descriptive exposure arithmetic only and returns `NOT_AVAILABLE` / `null` for every clinical field.

This is a scope decision, not a claim that the clinical questions are unimportant.

## Legacy model retired in full

| Legacy element | Baseline value | 065 disposition |
|---|---|---|
| Default dose | 200 mg/week | removed; dose field starts blank |
| Default body fat | 15% | removed; no body-fat input |
| Default inhibitor | none | removed; no inhibitor input |
| E2 formula | dose × (0.15 + body-fat / 200) | deleted, not adjusted |
| Example E2 | 45 pg/mL | deleted |
| Anastrozole multiplier | 0.75 / 0.5 | deleted |
| Letrozole multiplier | 0.35 | deleted |
| Bands | <20 low / 20–75 normal / >75 high | deleted |
| Action text | above 75 requires action | deleted |
| Confidence | 0.8 / 0.7 | `null` |
| Reference range | 20–75 pg/mL | `null` |
| Auto-draft / dashboard / AI | enabled | removed |

No legacy E2 number, inhibitor multiplier, band, reference range, recommendation or confidence survives in 065 source, schemas, i18n, tests or export.

## Identified sources — none approved or used

| ID | Candidate source | Use in 065 |
|---|---|---|
| S-065-01 | Any estradiol/aromatization model | `NOT_PROVIDED`; not used |
| S-065-02 | Any body-fat/aromatization coefficient | `NOT_PROVIDED`; not used |
| S-065-03 | Any aromatase-inhibitor dose-response source | `NOT_PROVIDED`; not used |
| S-065-04 | Any E2 reference interval / band source | `NOT_PROVIDED`; not used |
| S-065-05 | Any individual-response or symptom model | `NOT_PROVIDED`; not used |

Only the arithmetic definition is sourced: `weekly = dose per administration × administrations per week`, `daily = weekly ÷ 7`, evidence **E1**. There is no clinical coefficient and no unit conversion.

## Mandatory null invariants

When a result is produced:

- `clinical_assessment = 'NOT_AVAILABLE'`
- `e2_estimate = null`
- `aromatization_rate = 'NOT_AVAILABLE'`
- `e2_band = 'NOT_AVAILABLE'`
- `ai_effect / body_fat_effect = 'NOT_AVAILABLE'`
- `individual_prediction = 'NOT_AVAILABLE'`
- `recommendation = 'NOT_AVAILABLE'`
- `reference_range = null`
- `provenance.confidence = null`
- `provenance.dataQuality = 'not_assessed'`
- `claims_suppressed = 16`

Any non-null clinical value fails the strict descriptive schema and the guarded pipeline returns an error (DEGRADED in the UI).

## Forbidden behaviours verified absent

- No E2 estimate, band, rate, percentage or probability.
- No body-fat or aromatase-inhibitor factor.
- No drug, dose, protocol, titration or start-date recommendation.
- No individual response, symptom or lab-value prediction.
- No reference range, confidence, risk or urgency score.
- No personal default or empty→zero coercion.
- No auto-draft, history, dashboard, session, cloud or AI transfer.

## Residual risk

- The name "Aromatase Conversion Calculator" may imply an E2 conversion. The header, subtitle and N/A panel explicitly state "descriptive only / no approved aromatization model".
- Users may read weekly testosterone exposure as an E2 proxy. The UI repeats that dose and frequency alone cannot establish an individual estradiol response.
- The frequency range allows 0.5–14 administrations/week, including unusual schedules. It is accepted as descriptive input only; no adherence or clinical interpretation is made.
- No body-fat or inhibitor inputs exist, so users cannot obtain the legacy output even if they expect it.
- This is E3-local safety evidence. E4 deployment, clinical sign-off and owner acceptance are separate gates.

