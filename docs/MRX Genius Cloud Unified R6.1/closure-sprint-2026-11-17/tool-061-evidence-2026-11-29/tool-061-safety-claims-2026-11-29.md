# Tool 061 — Safety and suppressed-claims evidence

## Safety position

The tool performs descriptive arithmetic on self-reported weekly counts. A count is not a clinical measurement. The tool does not diagnose hair loss or its cause, does not define normal/abnormal shedding, does not grade or interpret a stage, does not predict future loss or density, does not infer DHT, does not analyse photos and does not recommend a drug, dose, cycle or treatment.

## Ten suppressed E0 claims

All are `source: null`, `publisher: null`, `reviewedOn: null`, `evidenceLevel: E0`, `status: PENDING_SPECIALIST_APPROVAL`, `suppressed: true`.

| ID | Suppressed claim |
|---|---|
| C-061-01 | An average weekly shed count diagnoses hair loss or its cause. |
| C-061-02 | A count below 50, between 50 and 100, or above 100 defines stable, monitor or accelerated shedding. |
| C-061-03 | A Norwood stage can be converted into minimal, moderate or advanced severity by this tool. |
| C-061-04 | Norwood stage 5 or higher requires a dermatology referral. |
| C-061-05 | Reported 5-ARI use explains transient shedding or should change the result. |
| C-061-06 | Weekly shed counts predict future hair loss, density or treatment response. |
| C-061-07 | Ordinary photographs can establish hair density or a clinical stage. |
| C-061-08 | DHT activity or 5-alpha-reductase conversion can be inferred from counts or Norwood stage. |
| C-061-09 | A change in reported counts proves biological change or treatment success. |
| C-061-10 | A 0–100 reference range applies to self-reported weekly shed counts. |

`claims_suppressed = 10`; `TOOL_061_SOURCES = []`; the only source is the E1 arithmetic definition (mean, min, max, first-to-last difference). It has no clinical authority, publisher, year or URL.

## Visible limitations

The UI states that shedding varies with washing, combing, styling and season; that a count change does not prove biological change; that there is no normal/abnormal threshold, stage interpretation, density estimate, prediction, photo analysis, DHT inference, drug/protocol advice or treatment-success claim; and that no data is saved.

The stage field is optional. When supplied it is shown only as a recorded number. The result literally returns `stage_interpretation: NOT_AVAILABLE` and the reason “no approved severity conversion; the value is recorded, not interpreted”.

## Negative coverage

- `tool-061-hair-loss-tracker-runtime-negative.test.ts` (9 tests) rejects source identifiers for diagnosis, staging, banding, referral, drug/dose, prediction, DHT, photo, confidence and persistence.
- The same test asserts that no AI-provider or AI-context import exists and that the UI contract contains no `buildAiContext`/provider call.
- `tool-061-hair-loss-tracker-pipeline.test.ts` asserts the four N/A fields, nil reference range, 10 suppressed claims and absence of band labels.
- `tool-061-hair-loss-tracker-contract.test.ts` asserts all claims are E0/unsourced/suppressed and that capability `cannot` covers the prohibitions.
- Component/i18n tests assert the limitations and N/A panels in EN and AR.

## Borderline wording controlled

“Increased/decreased” describes the entered numbers only, not a biological trend. “Average weekly shed” is the arithmetic mean of entered counts, not a measured rate. “Stage” is a self-reported record, never a severity. “What-if” is a scenario, never a forecast. “Sensitivity” is `1/n` arithmetic, never a clinical threshold.

## Residual risk

A user may still interpret a count change medically despite the copy. The mitigation is explicit wording, suppressed claims, no thresholds, no prediction and no treatment advice. Any future clinical interpretation requires a sourced, reviewed, specialist-approved pack and a new cycle; it cannot be added by relabelling this tool.
