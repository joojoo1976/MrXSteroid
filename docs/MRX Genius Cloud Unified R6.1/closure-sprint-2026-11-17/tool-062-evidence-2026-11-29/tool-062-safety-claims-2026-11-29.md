# Tool 062 — Medical Safety Claims and Suppression (2026-11-29)

**Rule:** no unapproved clinical claim may be displayed, inferred or put in the result contract. Every clinical claim is recorded as E0 and suppressed.

## 1. Claim register

| ID | Claim theme | Evidence | Status | Emitted? |
|---|---|---|---|---|
| C-062-01 | Age-specific PSA ceiling defines a category | E0 / no source | PENDING_SPECIALIST_APPROVAL | No |
| C-062-02 | PSA can be labelled normal/abnormal/low/high by this tool | E0 / no source | PENDING_SPECIALIST_APPROVAL | No |
| C-062-03 | A rise above 0.75 ng/mL/year requires referral | E0 / no source | PENDING_SPECIALIST_APPROVAL | No |
| C-062-04 | A difference diagnoses or excludes prostate cancer | E0 / no source | PENDING_SPECIALIST_APPROVAL | No |
| C-062-05 | A single PSA excludes prostate cancer | E0 / no source | PENDING_SPECIALIST_APPROVAL | No |
| C-062-06 | The tool can recommend biopsy/imaging/biomarker/referral | E0 / no source | PENDING_SPECIALIST_APPROVAL | No |
| C-062-07 | The tool can set an individual screening interval | E0 / no source | PENDING_SPECIALIST_APPROVAL | No |
| C-062-08 | PSA velocity alone diagnoses or predicts | E0 / no source | PENDING_SPECIALIST_APPROVAL | No |
| C-062-09 | The tool can produce a risk score/probability | E0 / no source | PENDING_SPECIALIST_APPROVAL | No |
| C-062-10 | The tool can advise treatment or a drug | E0 / no source | PENDING_SPECIALIST_APPROVAL | No |
| C-062-11 | Age alone determines interpretation | E0 / no source | PENDING_SPECIALIST_APPROVAL | No |
| C-062-12 | A validated clinical model exists | E0 / no source | PENDING_SPECIALIST_APPROVAL | No |

All twelve have `source=null`, `publisher=null`, `reviewedOn=null`, `evidenceLevel=E0`, `suppressed=true`. `claims_suppressed=12` is a literal in the result.

## 2. What the tool is allowed to say

- The entered current PSA value and optional previous value.
- Their arithmetic difference and percentage change.
- The direction of the arithmetic change (higher/lower/unchanged/not comparable).
- That the date, interval, assay and clinical context are unknown.
- That the two values may not be comparable.
- That the result is not a diagnosis, risk score, screening rule or referral.
- That a clinician should be consulted about concerns.

It is **not** allowed to say normal, abnormal, low, high, safe, concerning, elevated, rapid, aggressive, benign, malignant, “needs biopsy”, “needs imaging”, “see a specialist within X”, or any screening interval.

## 3. Medical prohibitions verified

| Prohibition | Status | Evidence |
|---|---|---|
| Cancer diagnosis or exclusion | Enforced | result literals; 12 E0 claims; UI copy; browser |
| Normal/abnormal claim without approval | Enforced | no band/threshold in engine/schema/UI |
| Biopsy/imaging/drug recommendation | Enforced | no such field or copy |
| Individual screening interval | Enforced | `screening_recommendation=NOT_AVAILABLE` |
| Referral decision from numeric threshold | Enforced | no referral rule; D-C5 blocked |
| Invented reference range | Enforced | `reference_range=null` |
| Standalone PSA-velocity diagnosis | Enforced | `velocity_interpretation=NOT_AVAILABLE` |
| Age-only interpretation | Enforced | no age input; no age ceiling |
| Uncalibrated confidence | Enforced | `confidence=null`, `dataQuality=not_assessed` |
| Clinical model presented as valid | Enforced | `clinical_assessment=NOT_AVAILABLE` |

## 4. Residual risk

- A user may still misinterpret a difference as clinically meaningful despite the disclaimer.
- A clinician may still use the number; the tool does not control that.
- The input range `0…1000` is technical, not clinical; it does not define normality.
- The page cannot verify assay, interval or symptoms.
- No clinical safety case exists because no clinical model exists.

## 5. Verdict

The safe scope is implemented: arithmetic only, all clinical claims E0/suppressed, all clinical fields literal `NOT_AVAILABLE`. **No clinical claim is approved or released.**
