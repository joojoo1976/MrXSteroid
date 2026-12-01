# Tool 064 — GENIUS-12 / CORE-5 report (2026-11-30)

## Fixed box order

| Box | Title | Content in 064 | CORE |
|---:|---|---|---|
| 1 | KPI | entered months, caption "entered duration only" | — |
| 2 | Primary result | descriptive cycle-free timeline | c1 |
| 3 | Formula | weeks = months × 4.345; blocks = floor(weeks / 12) | c2 |
| 4 | Inputs summary | valid/invalid month entry; sleep context | — |
| 5 | What-if (descriptive) | hypothetical months recomputed with same arithmetic | — |
| 6 | Sensitivity | one month ≈ 4.3 weeks; block may change | — |
| 7 | Safety | no score/fertility/medication/diagnosis; no individual rule | c3 |
| 8 | Cross-tool | 063 Testicular Suppression (hormonal-health); 065 Aromatase Conversion (pharmacokinetics) | — |
| 9 | Evidence | E1 arithmetic only; clinical sources not approved | c4 |
| 10 | Export | local CSV with explicit NOT_AVAILABLE fields | — |
| 11 | History | no draft/history/dashboard/cloud record | — |
| 12 | Next actions | record clinical results; no medication change from this page | c5 |

CORE-5 order verified in source and browser: `[2,3,7,9,12]` → `c1,c2,c3,c4,c5`.

## What-if

The what-if field accepts a hypothetical month value and recomputes weeks/blocks/remainder. It does **not**:

- change a clinical field (there are none);
- apply a recovery curve;
- use sleep, age, HCG or training;
- produce a projected date or probability.

Browser example: 12 months → 52.1 weeks / 4 blocks / 4.1 weeks into block.

## Evidence box

Displays "CLINICAL SOURCES: NOT APPROVED" and states that only arithmetic definitions are sourced (E1). No citation is dressed up as a clinical model.

## Cross-tool

Both links are anchors to canonical category routes. No value is transferred, prefilled or read from a session. 063 is `/smarttools/hormonal-health/tool-063-testicular-suppression-calculator`; 065 is `/smarttools/pharmacokinetics/tool-065-aromatase-conversion-calculator`.

## Export

CSV is local, gated on a valid result, and uses `NOT_AVAILABLE` / `NOT_ASSESSED` for suppressed fields. Contract test asserts 21 rows and no numeric recovery score.

## Browser verification

14 snapshots / 14 screenshots; all 12 boxes present in EN and AR at 1440 and 390 px; no console errors, no AI panel, no horizontal overflow.
