# Tool 067 — GENIUS-12 and CORE-5 crosswalk

GENIUS boxes are rendered in fixed order 1–12. CORE-5 is exactly boxes 2, 3, 7, 9 and 12, marked data-core c1..c5.

| # | Box | CORE | 067 content | Evidence |
|---:|---|---|---|---|
| 1 | KPI | — | 200.00 descriptive quotient, not a target | browser |
| 2 | Primary result | c1 | 200.00 plus same-unit formula | browser |
| 3 | Formula | c2 | T pg/mL = T ng/dL x 10; Q = T pg/mL / E2 pg/mL | browser; math report |
| 4 | Inputs summary | — | Entered T and E2 with units | browser |
| 5 | What-if | — | Hypothetical total T recomputes the same quotient; no forecast | browser; UI test |
| 6 | Balance | — | NOT_AVAILABLE + NO_APPROVED_BALANCE_MODEL | browser |
| 7 | Safety | c3 | Six safety items and explicit no-claim boundary | browser |
| 8 | Cross-tool | — | 066 and 068 manual-reentry links | browser hrefs |
| 9 | Evidence | c4 | E1 arithmetic and one E1 context-only review; no approved balance model | browser; source register |
| 10 | Export | — | Local CSV only, 20 rows | browser; contract test |
| 11 | History | — | No history, autosave, draft, snapshot or story | browser |
| 12 | State and next actions | c5 | FULL plus reset/verify/re-entry actions | browser |

## Independence from shared shell

The shared R6ToolShell normally renders its own boxes. Tool 067 is listed in R6_EXEMPT_SLUGS, so the page renders one and only one set of 12 boxes. Browser evidence counts 12 and no duplicates.

## What-if boundary

The what-if field accepts a hypothetical total testosterone and recomputes T pg/mL and Q using the same arithmetic. It is labelled a scenario, carries no prediction, and does not compare to a target. It never produces a band, warning, recommendation or confidence.

## Unavailable content

Boxes 6 and 9 display NOT_AVAILABLE with a reason. Box 11 explicitly says history is not available. No history, rating, trend, sensitivity, community comparison or clinical what-if is fabricated.
