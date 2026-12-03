# Tool 074 — Suppressed Claims

`BP_CLAIMS_SUPPRESSED = 8`. Each claim is serializable with `approval_state: "SUPPRESSED"`, `evidence_grade: "E0"`, `source: null` and `approved_at: null`. A suppressed claim is recorded, never evaluated and never rendered as fact.

| ID | Claim text | Why suppressed | Visible countermeasure |
| --- | --- | --- | --- |
| C-074-01 | One reading is sufficient to diagnose hypertension or hypotension. | Guidelines require repeated readings over time; one reading is insufficient. | “One reading is not a diagnosis” panel; diagnosis N/A. |
| C-074-02 | The AHA/ACC category is a clinical diagnosis of this person. | A reference category is not an individual diagnosis. | Category labelled “reference category, not a diagnosis”. |
| C-074-03 | A reading above 180/120 is by itself an emergency determination. | Emergency depends on symptoms and persists after recheck; no automatic determination. | Severe guidance: recheck ≥1 min, clinician if persistent, emergency if serious symptoms. |
| C-074-04 | The calculated MAP is a treatment target or a measure of organ perfusion in this person. | MAP here is arithmetic only; no approved target or perfusion claim. | MAP note: derived arithmetic, not a target or perfusion measure. |
| C-074-05 | The calculated pulse pressure diagnoses arterial stiffness or cardiovascular disease. | PP is subtraction; it is not a diagnostic test. | PP note: arithmetic only, not a diagnosis. |
| C-074-06 | A single home reading can be used to start, stop or change blood-pressure medication. | Medication decisions require clinical review. | No medication advice; explicit limitation. |
| C-074-07 | A home reading is interchangeable with a validated clinical or ambulatory measurement. | Device, cuff, posture and method are not collected or validated here. | Limitations list device/cuff/posture/method as outside scope. |
| C-074-08 | The category predicts this person’s future cardiovascular events. | No approved risk model; category is cross-sectional. | No risk score; claim suppressed. |

## Enforcement

- The schema exports exactly eight claim IDs; the contract test freezes the set.
- The CSV includes only `claims_suppressed` as the count `8`; it does not export claim text as a finding.
- The UI does not render suppressed claims as results; it renders the positive limitation/countermeasure instead.
- There is no `PASS_WITH_GAP` conversion. These are suppression controls, not evidence that the claims are true.
