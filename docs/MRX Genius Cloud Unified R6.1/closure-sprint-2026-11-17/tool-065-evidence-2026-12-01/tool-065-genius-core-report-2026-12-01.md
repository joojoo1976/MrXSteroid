# Tool 065 — GENIUS-12 / CORE-5 report (2026-12-01)

## Fixed box order

| Box | Title | Content in 065 | CORE |
|---:|---|---|---|
| 1 | KPI | entered dose × frequency | — |
| 2 | Primary result | arithmetic weekly exposure | c1 |
| 3 | Formula | weekly = dose × frequency; daily = weekly ÷ 7 | c2 |
| 4 | Inputs summary | both fields recorded; no clinical input | — |
| 5 | What-if (descriptive) | hypothetical weekly exposure recomputed; daily = /7 | — |
| 6 | Sensitivity | one extra administration changes exposure arithmetically | — |
| 7 | Safety | no E2/rate/band/inhibitor/body-fat/recommendation; no individual rule | c3 |
| 8 | Cross-tool | 060 5-Alpha Conversion (pharmacokinetics); 066 Estrogen Sensitivity (hormonal-health) | — |
| 9 | Evidence | E1 arithmetic only; clinical sources not approved | c4 |
| 10 | Export | local CSV with explicit NOT_AVAILABLE fields | — |
| 11 | History | no draft/history/dashboard/cloud record | — |
| 12 | Next actions | re-check arithmetic; clinical questions need a qualified clinician | c5 |

CORE-5 order verified in source and browser: `[2,3,7,9,12]` → `c1,c2,c3,c4,c5`.

## What-if

The what-if field accepts 0–7000 mg/week and divides by seven. It does **not**:

- estimate E2 or an aromatization rate;
- apply a body-fat or inhibitor factor;
- produce a band, probability or recommendation;
- store or transfer the hypothetical.

Browser example: 700 mg/week → 100 mg/day, with the weekly value still shown.

## Evidence box

Displays "CLINICAL SOURCES: NOT APPROVED" and states that only arithmetic definitions are sourced (E1). No citation is dressed up as a clinical model.

## Cross-tool

Both links are anchors to canonical category routes. No value is transferred, prefilled or read from a session. 060 is `/smarttools/pharmacokinetics/tool-060-5-alpha-conversion-calculator`; 066 is `/smarttools/hormonal-health/tool-066-estrogen-sensitivity-manager`.

## Export

CSV is local, gated on a valid result, and uses `NOT_AVAILABLE` / `NOT_ASSESSED` for suppressed fields. Contract test asserts 20 rows and no numeric E2.

## Browser verification

14 snapshots / 14 screenshots; all 12 boxes present in EN and AR at 1440 and 390 px; no console errors, no AI panel, no horizontal overflow.

