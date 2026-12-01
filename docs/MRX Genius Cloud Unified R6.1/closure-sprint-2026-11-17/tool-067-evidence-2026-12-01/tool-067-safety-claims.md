# Tool 067 — suppressed claims and safety boundary

Date: 2026-12-01
Source: lib/tools/r6/tool-067-estrogen-balance-calculator-contract.ts

## Claims register

All 17 claims have evidenceLevel **E0**, source/publisher/reviewedOn **null**, status **PENDING_SPECIALIST_APPROVAL**, suppressed **true**. No claim is an affirmative result. Claim strings appear only in the internal contract or in a safety sentence that negates them.

| ID | Suppressed claim | Level | Status |
|---|---|---|---|
| C-067-01 | A total-testosterone to estradiol ratio of 14:1 to 30:1 is an optimal physiological target for every user. | E0 | SUPPRESSED / PENDING_SPECIALIST_APPROVAL |
| C-067-02 | Dividing total testosterone in ng/dL by estradiol in pg/mL produces a physiological ratio rather than a unit-convention quotient. | E0 | SUPPRESSED / PENDING_SPECIALIST_APPROVAL |
| C-067-03 | A quotient below 14 proves estrogen dominance. | E0 | SUPPRESSED / PENDING_SPECIALIST_APPROVAL |
| C-067-04 | A quotient from 14 through 30 means balanced-optimal estrogen balance. | E0 | SUPPRESSED / PENDING_SPECIALIST_APPROVAL |
| C-067-05 | A quotient above 30 proves androgen dominance or crushed estradiol. | E0 | SUPPRESSED / PENDING_SPECIALIST_APPROVAL |
| C-067-06 | Estradiol below 15 pg/mL proves low estradiol with joint or cardiovascular risk. | E0 | SUPPRESSED / PENDING_SPECIALIST_APPROVAL |
| C-067-07 | Estradiol above 60 pg/mL proves elevated estradiol requiring monitoring. | E0 | SUPPRESSED / PENDING_SPECIALIST_APPROVAL |
| C-067-08 | One quotient classifies a person as estrogen-balanced, estrogen-dominant or androgen-dominant. | E0 | SUPPRESSED / PENDING_SPECIALIST_APPROVAL |
| C-067-09 | One estradiol value proves estrogen deficiency or estrogen excess. | E0 | SUPPRESSED / PENDING_SPECIALIST_APPROVAL |
| C-067-10 | Total testosterone is the appropriate denominator for every population, assay and clinical context. | E0 | SUPPRESSED / PENDING_SPECIALIST_APPROVAL |
| C-067-11 | A 14:1 to 30:1 reference range applies to every user, assay, age and clinical context. | E0 | SUPPRESSED / PENDING_SPECIALIST_APPROVAL |
| C-067-12 | A confidence of 0.85 or 0.75 can be attached to the quotient. | E0 | SUPPRESSED / PENDING_SPECIALIST_APPROVAL |
| C-067-13 | Clinical warnings can be issued from two laboratory values without an approved warning rule. | E0 | SUPPRESSED / PENDING_SPECIALIST_APPROVAL |
| C-067-14 | The tool can predict an individual hormonal response or symptom course from the quotient. | E0 | SUPPRESSED / PENDING_SPECIALIST_APPROVAL |
| C-067-15 | The tool can recommend an aromatase inhibitor, testosterone dose, titration or treatment start date. | E0 | SUPPRESSED / PENDING_SPECIALIST_APPROVAL |
| C-067-16 | Estrogen balance can be determined without an approved model, population and assay definition. | E0 | SUPPRESSED / PENDING_SPECIALIST_APPROVAL |
| C-067-17 | History, auto-saved drafts, a Bio-Dashboard snapshot, AI analysis or cloud transfer may be used for these health values. | E0 | SUPPRESSED / PENDING_SPECIALIST_APPROVAL |

## Visible safety items (EN)

1. This is a descriptive arithmetic record, not a diagnosis or an estrogen-balance classification.
2. Neither laboratory value is interpreted, and no 14:1–30:1 target or other reference range is applied.
3. No low-E2, high-E2, estrogen-dominance or androgen-dominance warning is issued.
4. No aromatase inhibitor, testosterone dose, titration, urgency or treatment is recommended.
5. A quotient of concentrations is not a molar ratio, a physiological target or a measure of tissue effect.
6. Do not use this page to start, stop or change any medicine.

## Visible limitations (EN)

1. It does not produce an optimal or “balanced” testosterone-to-estradiol ratio.
2. It does not classify estrogen dominance, androgen dominance, low E2 or high E2.
3. It does not predict an individual hormonal response or symptom course.
4. It does not provide a reference range or confidence score.
5. It does not save, sync, transmit to AI or write to a dashboard.

## Result-level suppression

- Balance classification, optimal ratio, estrogen status, androgen status, clinical warnings, clinical assessment, individual prediction and recommendation are literal **NOT_AVAILABLE**.
- Reference range is **null** and renders **NOT_AVAILABLE**.
- Confidence is **null** and renders **NOT_ASSESSED**.
- Data quality is **not_assessed**.
- CSV rows for the same fields carry the same N/A markers.
- The browser test rejects the affirmative labels Estrogen Dominance, Androgen Excess, Crushed E2, Clinical Warning and Treatment Recommendation. It does not reject the same words inside an explicit negation.

## Claim count check

Claims parsed from source: **17**. Expected: **17**.

