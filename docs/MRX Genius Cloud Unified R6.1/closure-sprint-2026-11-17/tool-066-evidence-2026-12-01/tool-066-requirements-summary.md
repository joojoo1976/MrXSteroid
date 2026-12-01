# Tool 066 — atomic requirements summary

The machine-readable ledger is `tool-066-requirements-ledger.csv` (87 data rows, plus header).

| Rule | Requirements | PASS |
|---|---:|---:|
| R1 identity/routing | 8 | 8 |
| R2 strict input | 10 | 10 |
| R3 deterministic engine | 8 | 8 |
| R4 strict result / N/A | 12 | 12 |
| R5 history integration | 2 | 2 |
| R6 states / GENIUS / CORE | 19 | 19 |
| R7 i18n / privacy / a11y | 14 | 14 |
| R8 verification / evidence | 14 | 14 |
| **Total** | **87** | **87** |

## Denominator integrity

- All 87 rows are applicable to Tool 066. No row is N/A.
- The 17 suppressed clinical claims are recorded inside the result and tested; they are not counted as passed clinical requirements.
- No PASS_WITH_GAP row exists: every row has direct source/test/browser evidence.
- BLOCKED E4, NOT RUN E5, PENDING_OWNER and NOT RELEASED are gate statuses outside the 87-row denominator. They are not relabeled as N/A and do not inflate the 100%.

## Row groups

- A-01..A-08 identity, catalog, EN/AR route and 308 redirect
- B-01..B-10 strict input and numeric/enum handling
- C-01..C-08 deterministic echo and 0–4 domain formula
- D-01..D-12 strict result and explicit N/A
- E-01..E-08 EMPTY/PARTIAL/INVALID/FULL/DEGRADED and export gate
- F-01..F-12 GENIUS-12 with CORE-5 at 2/3/7/9/12
- G-01..G-06 EN/AR parity, RTL/LTR, accessibility
- H-01..H-08 no storage, auto-save, dashboard, API, AI, upload, transfer or secrets
- I-01..I-12 focused/shared/historical tests, tsc, ESLint, build, routes, browser
- J-01..J-03 R0 baseline, R5 history, evidence integrity
