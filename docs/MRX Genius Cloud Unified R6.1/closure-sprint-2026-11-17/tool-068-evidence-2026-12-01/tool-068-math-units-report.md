# Tool 068 — math and units report

## Calculation

There is no clinical calculation, score, quotient, ratio, percentage, risk, stage or grade.

The only numeric operations are input normalisation and range checks:

1. Arabic-Indic digits are mapped to ASCII digits.
2. The Arabic decimal separator is mapped to a dot.
3. Duration must match a whole-number pattern.
4. Lump size must match a decimal pattern with at most two digits after the dot.
5. Range checks use the form bounds below.

## Form bounds

| Field | Bound | Type | Meaning |
|---|---|---|---|
| duration_weeks | 0 to 520 | integer | form entry limit only |
| lump_size_cm | 0.1 to 10 | decimal, at most 2 places | form entry limit only |

These are not clinical thresholds, normal ranges, cut-offs or staging criteria.

## Echo rules

- A boolean observation is echoed exactly as entered.
- Duration is echoed as entered after integer normalisation.
- A missing lump size is null in the result and NOT_PROVIDED in the display and CSV.
- A size is rejected when the palpable-lump answer is no.
- No value is inferred from another value.

## Display and export

- Duration displays in weeks.
- Size displays in centimetres.
- CSV preserves the numeric value and emits NOT_PROVIDED for null size.
- reference_range exports NOT_AVAILABLE and confidence exports NOT_ASSESSED because both are null.
- No rounding is applied beyond parsing the entered text.

## Confidence and quality

confidence is null. dataQuality is not_assessed. No mathematical confidence exists, so no 0.8, 0.7 or other value can be attached.

## Example trace

Input: tenderness yes, palpable lump yes, size 2.5 cm, duration 12 weeks, visible yes, galactorrhea no, known prolactin disorder no.

Output: the same seven observations, record_id gynecomastia-observation-record-v1, tissue_stage NOT_AVAILABLE, fibrosis_status NOT_AVAILABLE, clinical_assessment NOT_AVAILABLE, escalation NOT_AVAILABLE, clinical_warnings NOT_AVAILABLE, reference_range null, confidence null, dataQuality not_assessed.

No stage, grade, risk or recommendation is computed.
