# Tool 075 — Claims Suppression

All ten claims are recorded with `source: null`, `publisher: null`, `reviewedOn: null`, `evidenceLevel: E0`, `status: PENDING_SPECIALIST_APPROVAL` and `suppressed: true`. None is evaluated or rendered as a confirmed fact.

| Claim ID | Suppressed claim | Implementation consequence |
| --- | --- | --- |
| C-075-01 | One reading diagnoses arterial stiffness, hypertension or vascular disease. | diagnosis and clinical assessment are `NOT_AVAILABLE` |
| C-075-02 | Pulse pressure is a direct measurement of arterial stiffness in this person. | stiffness band is `NOT_AVAILABLE`; PP shown only as arithmetic |
| C-075-03 | TC/HDL or TG/HDL diagnoses dyslipidemia, insulin resistance or cardiovascular disease. | lipid interpretation is `NOT_AVAILABLE` |
| C-075-04 | Universal ratio cut-offs apply to every population. | no ratio cut-off or target is shown |
| C-075-05 | Age and smoking can be converted into fixed points in a validated arterial risk score. | context is echoed but never scored; no points model |
| C-075-06 | A 0–100 arterial score predicts future cardiovascular events. | risk score is `NOT_AVAILABLE` / no validated outcome model |
| C-075-07 | The legacy low/moderate/elevated stiffness band is a clinical classification. | no stiffness band; explicit N/A |
| C-075-08 | A single record can be used to start, stop or change medication. | no medication advice; no medication UI/CSV field |
| C-075-09 | These calculations replace a lipid panel, measured stiffness test or clinical assessment. | limitations state they do not replace tests or assessment |
| C-075-10 | The tool determines whether this person is having a cardiac emergency. | emergency determination is `NOT_AVAILABLE`; symptoms trigger emergency guidance only |

## Boundary

The only public category is the AHA/ACC 2025 adult BP reference label. Every model-dependent outcome remains N/A with an approved reason. No suppressed claim is promoted to a fact by copy, CSV, tooltip or browser state.
