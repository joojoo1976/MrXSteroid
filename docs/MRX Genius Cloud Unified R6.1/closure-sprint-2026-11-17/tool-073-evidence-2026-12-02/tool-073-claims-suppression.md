# Tool 073 — Claims Suppression Register

Tool: `mrx.tool.073-immune-system-optimizer`  
Claims suppressed: **16 / 16**  
Evidence level: **E0** for every claim

| ID | Legacy claim | Level | Suppression reason |
| --- | --- | --- | --- |
| C-073-01 | additive 0–100 immune resilience score with hidden +20 baseline | E0 | legacy engine weight table; no approved immunity model or validation study |
| C-073-02 | score bands <45 compromised, 45–74 moderate, ≥75 robust | E0 | arbitrary thresholds; no clinical derivation |
| C-073-03 | serum 25(OH)D 40–70 ng/mL is optimal and adds +30 points | E0 | no source for the range or the point value |
| C-073-04 | vitamin D below 30 ng/mL impairs innate T-cell activation | E0 | mechanistic claim not established for an individual record |
| C-073-05 | untested vitamin D can be replaced by +15 neutral points | E0 | missing data was converted into a favourable score |
| C-073-06 | sleep ≥7.5 h adds +25, <6.5 h adds +5 | E0 | no dose-response source or validated scoring |
| C-073-07 | chronic sleep deprivation blunts NK cell function in this person | E0 | population mechanism cannot be asserted for this individual |
| C-073-08 | extreme overreaching creates a transient immunosuppressive window | E0 | context claim, not a measured outcome |
| C-073-09 | a deload can prevent an immune crash | E0 | causal intervention claim without trial evidence |
| C-073-10 | zinc and vitamin C add +15 immune points | E0 | no validated supplement scoring |
| C-073-11 | recurrent colds signal underlying immunological stress | E0 | self-report cannot establish immunological stress |
| C-073-12 | score can guide supplementation, training or immune priorities | E0 | would constitute medical advice from an unvalidated score |
| C-073-13 | an immune resilience reference range of 0–100 is meaningful | E0 | fabricated reference range |
| C-073-14 | confidence 0.8 describes reliability of the immunity result | E0 | fixed confidence with no calibration |
| C-073-15 | score predicts infection risk or immune competence | E0 | no predictive validation |
| C-073-16 | sleep, strain and supplements are direct measurements of immune function | E0 | they are self-reported exposures, not immune measurements |

All sixteen are removed from the result. The canonical output carries `claims_suppressed: 16`; no claim is converted into a finding, score, band, priority or warning.
