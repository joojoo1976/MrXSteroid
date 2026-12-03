# Tool 075 — R5 Proposal Crosswalk

Reviewed against the independent forensic audit, the legacy implementation and the cited sources before coding.

| P | Proposal | Decision | Reason |
| --- | --- | --- | --- |
| P1 | Keep a 0–100 arterial risk index with age/smoking/pulse-pressure/lipid points | **REJECT** | No inspected source supplies the weights, cut-offs, calibration or outcome validation. The score is replaced by `NOT_AVAILABLE` with reason `NO_VALIDATED_OUTCOME_MODEL`. |
| P2 | Add boundary/coach explanations for every field | **ACCEPT, SCOPED** | Each field has a plausibility range and help text; no treatment threshold is implied. |
| P3 | Replace the narrative with deterministic record text | **ACCEPT** | Category guidance and limitations are static EN/AR strings; no generated prose or raw engine dump. |
| P4 | Add what-if projections for BP or lipids | **REJECT** | No forecast, trajectory, target or counterfactual is supported by one reading. The GENIUS surface states `NOT_AVAILABLE`. |
| P5 | Show current arterial/stiffness status | **REJECT for stiffness; ACCEPT for BP reference label** | The tool has no cfPWV, ABI, CIMT, CAC or imaging. It shows one AHA/ACC adult BP category and no stiffness status. |
| P6 | Support unit conversion for lipids/BP | **REJECT** | Inputs are fixed to mmHg and mg/dL. Silent conversion would add unvalidated assumptions and rounding. |
| P7 | Provide full EN/AR parity and RTL | **ACCEPT** | 116/116 keys, no placeholders, `dir` verified. |
| P8 | Add a visual trend chart | **REJECT** | One record and no history. A chart would imply a series. Arithmetic cards and fixed GENIUS boxes are used instead. |
| P9 | Add an AI explanation or health-data transfer | **REJECT** | No approved transfer path. Tool 075 is excluded from the shared AI explainer and has no AI context builder. |
| P10 | Link to related tools | **ACCEPT, MANUAL ONLY** | Three ordinary links (074, 076, 078); no automatic handoff, shared record or prefilled health data. |

## Ratio decision

TC/HDL and TG/HDL are calculated when both members of a pair are present. They are displayed as numbers with no cut-off, band or interpretation. The source review found no universal consensus cut-off; the legacy thresholds (2.0/3.5 and 3.8/5.0) are removed.

## Age and smoking decision

Both remain optional inputs because users may want to record context. Neither is scored, weighted or sent to the engine's arithmetic. The UI labels them “unscored context”, and the result contains them only as exact echoes or `null`.
