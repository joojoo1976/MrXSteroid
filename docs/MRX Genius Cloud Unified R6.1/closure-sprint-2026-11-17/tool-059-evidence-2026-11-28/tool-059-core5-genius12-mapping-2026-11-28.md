# Tool 059 — CORE-5 and GENIUS-12 Mapping

## 1. CORE-5

| CORE slot | Box | Function | Status |
|---|---|---|---|
| C1 | 2 — context values | Four entered values exactly, with units | FULL |
| C2 | 3 — formula | One arithmetic subtraction and constants | FULL |
| C3 | 7 — safety | Four prohibitions and 7 suppressed claims | FULL |
| C4 | 9 — evidence | One E1 arithmetic source; 0 clinical sources | FULL |
| C5 | 12 — next/feedback | Next steps; rating unavailable | PARTIAL (rating not implemented) |

Mapping constant: `CORE_MARK = {2:'c1',3:'c2',7:'c3',9:'c4',12:'c5'}`.

## 2. GENIUS-12 boxes

| # | ID | Content | Source | Status |
|---|---|---|---|---|
| 1 | summary | State, 4 inputs, receptor NA, 7 suppressed | engine | PASS |
| 2 | context | Four values with units | engine | PASS (CORE C1) |
| 3 | formula | Formula, reference, unit | static | PASS (CORE C2) |
| 4 | inputs | Input table | engine | PASS |
| 5 | what-if | Sleep scenario, same arithmetic; explicit not forecast | engine | PASS (scope-limited) |
| 6 | sensitivity | Receptor activity `NOT_AVAILABLE` + reason | not_available | PASS (explicit NA) |
| 7 | safety | No diagnosis/dose/cycle/protocol; no confidence/range; no persistence/AI | static | PASS (CORE C3) |
| 8 | cross-tool | Links to 058 and 060; manual re-entry only | static | PASS |
| 9 | evidence | E1 arithmetic source; 0 approved clinical sources; D-C4/D-CLIN | not_available | PASS (CORE C4) |
| 10 | export | CSV of inputs + arithmetic | engine | PASS |
| 11 | history | No history; W18 not approved | not_available | **PASS_WITH_GAP** |
| 12 | feedback | No rating/comments; next steps only | not_available | **PASS_WITH_GAP** (CORE C5) |

## 3. Gap semantics

Boxes 11 and 12 are rendered, labelled and safe, but they do not provide a
functional history or rating. They are counted as gaps, not as passes. The CORE-5
mapping is structurally complete; C5 is only partially functional.

## 4. What is deliberately absent

- No chart of receptor activity.
- No score gauge or band.
- No recommendation panel.
- No community comparison.
- No personalisation, history or model confidence.

These absences are not hidden: each is either an explicit `NOT_AVAILABLE` panel
or a documented gap.
