# Tool 075 — Claims Suppression

| Claim ID | Claim | Status | Approved model? | Evidence | Decision |
| --- | --- | --- | --- | --- | --- |
| C-075-01 | Arterial risk score / arterial age / cardiovascular event probability | SUPPRESSED | No | No approved model in scope | `arterial_risk_score` = NOT_AVAILABLE / NO_APPROVED_RISK_MODEL |
| C-075-02 | Clinical arterial stiffness / PWV / augmentation index diagnosis | SUPPRESSED | No | No cuff/device/PWV data | `stiffness_risk_band` = NOT_AVAILABLE / NO_APPROVED_STIFFNESS_MODEL |
| C-075-03 | Lipid interpretation / treatment target | SUPPRESSED | No | Ratios only, no targets | `lipid_interpretation` = NOT_AVAILABLE / NO_APPROVED_LIPID_INTERPRETATION |
| C-075-04 | Diagnosis / clinical assessment / emergency determination | SUPPRESSED | No | Screening context only | all NOT_AVAILABLE with approved reasons |
| C-075-05 | Medication start/stop/change advice | SUPPRESSED | No | No clinician/model | no medication UI/CSV/export field |
| C-075-06 | Normal BP means no arterial risk | SUPPRESSED | No | Contradicted by safety rule | explicit limitation/disclaimer |
| C-075-07 | Lipid ratios alone are sufficient for treatment decisions | SUPPRESSED | No | No approved target model | explicit limitation/disclaimer |
| C-075-08 | Trend/history/trajectory from one record | SUPPRESSED | No | Single-record scope | no history storage/projection; CSV has one record |

No suppressed claim is rendered as a confirmed fact. Any unavailable value is rendered as explicit N/A with reason.
