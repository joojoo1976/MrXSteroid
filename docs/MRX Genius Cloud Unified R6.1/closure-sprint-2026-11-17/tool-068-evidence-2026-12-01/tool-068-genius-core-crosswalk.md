# Tool 068 — GENIUS-12 and CORE-5 crosswalk

Fixed order is enforced by the array in components/tools/tool-068-gynecomastia-tracker.genius.tsx. Every box receives data-r6-box 1..12.

| Box | Content | CORE | Evidence |
|---:|---|---|---|
| 1 | Record status unavailable / no derived KPI | — | NOT_AVAILABLE caption |
| 2 | Primary record: seven observations | c1 | Observation section |
| 3 | Formula: no approved staging formula | c2 | NOT_AVAILABLE |
| 4 | Input completeness 0/7 to 7/7 | — | State panel |
| 5 | What-if: no simulation | — | NOT_AVAILABLE because no staging model |
| 6 | Tissue stage and fibrosis unavailable | — | Reason literals |
| 7 | Safety boundaries | c3 | Four safety bullets |
| 8 | Related tools 067 and 069 | — | Manual re-entry only |
| 9 | Evidence register | c4 | One E1 definition; 17 E0 claims |
| 10 | Export CSV local only | — | Disabled until FULL |
| 11 | History unavailable | — | No persistence |
| 12 | State and next actions | c5 | No clinical next step |

## CORE-5 assertion

- Box 2: c1
- Box 3: c2
- Box 7: c3
- Box 9: c4
- Box 12: c5
- All other boxes have no data-core attribute.

## Unavailable boxes

Box 3 states there is no approved staging formula. Box 5 states no what-if simulation exists because there is no approved staging model. Neither box offers a hypothetical stage, grade, warning, escalation or treatment.

## Fixed order test

The UI test asserts 12 boxes, the exact core mapping, cross links to 067/069 and the Box 5 unavailable message. Browser evidence asserts the same 12 boxes and c1..c5 on all four locale/device combinations.
