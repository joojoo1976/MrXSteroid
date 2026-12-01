# Tool 066 — GENIUS-12 and CORE-5 crosswalk

| # | GENIUS box | 066 content | CORE-5 |
|---:|---|---|---|
| 1 | KPI | 3 / 4 affected symptom domains — a descriptive count, not a grade |  |
| 2 | Primary result | Symptom domains reported (0–4), explicit N/A for sensitivity pattern | **C1** |
| 3 | Formula | `(water > 0) + (nipple ? 1 : 0) + (mood > 0) + (libido != none)` | **C2** |
| 4 | Inputs | E2 context, water retention, nipple sensitivity, mood lability, libido impact |  |
| 5 | What-if | Recomputes the domain count only; no sensitivity prediction |  |
| 6 | Sensitivity | Pattern and score NOT_AVAILABLE; no classification |  |
| 7 | Safety | Descriptive record, not diagnosis; no inhibitor/dose/titration recommendation | **C3** |
| 8 | Cross-tool | 065 aromatase conversion and 067 estrogen balance, manual re-entry only |  |
| 9 | Evidence | E1 formula source only; E2/E3 sensitivity sources not approved | **C4** |
| 10 | Export | Local CSV only; no upload/cloud |  |
| 11 | History | No history, auto-save, draft restore, dashboard snapshot or cloud sync |  |
| 12 | Feedback / next actions | Review the recorded domains with a clinician; no dose change | **C5** |

CORE-5 required boxes are present at positions `[2, 3, 7, 9, 12]`. Browser evidence confirms all 12 boxes at EN/AR 1440 and 390 with no horizontal overflow.

The box 5 what-if changes only the four domain inputs. It cannot produce a sensitivity pattern, score or recommendation because no such model or approval exists.
