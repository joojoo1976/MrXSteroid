# Tool 069 — Claims Suppression

- Suppressed claims: **15**
- Evidence level for every suppressed claim: **E0**
- Evaluated or displayed as clinical guidance: **No**
- Approved source packs: **0**
- External E1 source: **1** (`self-report-lifestyle-observation-record`)

## Claims

| ID | Claim | Level | State |
| --- | --- | --- | --- |
| `C-069-01` | A 20-point baseline plus hydration, fiber, cruciferous and NAC points measures hepatic detoxification capacity. | E0 | suppressed |
| `C-069-02` | A score of 90 out of 100 means optimal hepatic support. | E0 | suppressed |
| `C-069-03` | A score below 45 means suboptimal hepatic support. | E0 | suppressed |
| `C-069-04` | A score from 45 to 74 means moderate hepatic support. | E0 | suppressed |
| `C-069-05` | Drinking 3 liters of water daily improves liver detoxification. | E0 | suppressed |
| `C-069-06` | Eating 30 grams of fiber daily improves phase 3 excretion. | E0 | suppressed |
| `C-069-07` | Five cruciferous servings weekly improve phase 2 glucuronidation. | E0 | suppressed |
| `C-069-08` | NAC, glutathione or TUDCA supplements improve hepatic detoxification. | E0 | suppressed |
| `C-069-09` | More than seven drinks weekly compounds hepatic burden. | E0 | suppressed |
| `C-069-10` | Any alcohol with C17-aa oral compounds mandates zero alcohol. | E0 | suppressed |
| `C-069-11` | C17-aa oral compounds require active liver enzyme monitoring. | E0 | suppressed |
| `C-069-12` | A detox score can guide mitigation priorities. | E0 | suppressed |
| `C-069-13` | A confidence of 0.8 or 0.7 can be attached to the score. | E0 | suppressed |
| `C-069-14` | A 0-to-100 score is a valid reference range for hepatic support. | E0 | suppressed |
| `C-069-15` | Auto-saved drafts, a Bio-Dashboard snapshot, AI analysis or cloud transfer may be used for these health values. | E0 | suppressed |

## Policy

All 15 claims are retained in the contract as suppressed records so tests and audits can prove they are not emitted. None is evaluated by the engine. The UI does not display them as guidance, and the canonical output carries `claims_suppressed: 15`.

The only evidence input is the E1 self-report observation source. It supports recording what the user entered; it does not support any hepatic, detoxification, supplement, alcohol or monitoring claim.

Machine-readable copy: `tool-069-claims-suppression.json`.
