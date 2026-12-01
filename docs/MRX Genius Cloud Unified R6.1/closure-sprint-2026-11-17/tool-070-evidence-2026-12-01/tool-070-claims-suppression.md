# Tool 070 — Claims Suppression

- Suppressed claims: **15**
- Evidence level for every suppressed claim: **E0**
- Evaluated or displayed as clinical guidance: **No**
- Approved source packs: **0**
- External E1 source: **1** (`self-report-redox-lifestyle-observation-record`)

## Claims

| ID | Claim | Level | State |
| --- | --- | --- | --- |
| `C-070-01` | A 10-point baseline plus sleep, training, smoking, diet, androgen and antioxidant points measures oxidative stress burden. | E0 | suppressed |
| `C-070-02` | A score of 0 to 30 means low oxidative stress and 61 or more means high oxidative stress. | E0 | suppressed |
| `C-070-03` | Seven or more hours of sleep lower oxidative stress. | E0 | suppressed |
| `C-070-04` | More than twelve hours of hard training weekly raise oxidative stress. | E0 | suppressed |
| `C-070-05` | Smoking or vaping is the primary oxidative driver and adds 25 points. | E0 | suppressed |
| `C-070-06` | A high-sugar ultraprocessed diet adds 15 points to oxidative burden. | E0 | suppressed |
| `C-070-07` | An androgen dose of 750 mg weekly or more adds 20 points, and 300 mg or more adds 10. | E0 | suppressed |
| `C-070-08` | Adequate antioxidant support subtracts 15 points from oxidative burden. | E0 | suppressed |
| `C-070-09` | Polyphenol-rich whole foods improve redox balance. | E0 | suppressed |
| `C-070-10` | The score can guide mitigation priorities. | E0 | suppressed |
| `C-070-11` | A confidence of 0.8 or 0.7 can be attached to the score. | E0 | suppressed |
| `C-070-12` | A 0-to-100 score is a valid reference range for oxidative stress. | E0 | suppressed |
| `C-070-13` | A high score means endothelial risk. | E0 | suppressed |
| `C-070-14` | Supplement doses can be recommended from the score. | E0 | suppressed |
| `C-070-15` | Auto-saved drafts, a Bio-Dashboard snapshot, AI analysis or cloud transfer may be used for these health values. | E0 | suppressed |

## Policy

All 15 claims are retained in the contract as suppressed records so tests and audits can prove they are not emitted. None is evaluated by the engine. The UI does not display them as guidance, and the canonical output carries `claims_suppressed: 15`.

The only evidence input is the E1 self-report observation source. It supports recording what the user entered; it does not support any oxidative-stress, redox, supplement, androgen, smoking or monitoring claim.

Machine-readable copy: `tool-070-claims-suppression.json`.
