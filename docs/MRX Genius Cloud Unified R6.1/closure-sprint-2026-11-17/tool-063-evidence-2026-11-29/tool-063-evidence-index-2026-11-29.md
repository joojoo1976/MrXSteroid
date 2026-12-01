# Tool 063 — evidence index (2026-11-29)

Package root: docs/MRX Genius Cloud Unified R6.1/closure-sprint-2026-11-17/tool-063-evidence-2026-11-29/
Source commit: a071bbd8dc14bbe38f0422d117193484635e3a00
Build ID: qtrdi23GQiTUKos493euD

## Required 16 items

| # | Item | File |
|---:|---|---|
| 1 | R0 forensic baseline | tool-063-r0-forensic-baseline-2026-11-29.md |
| 2 | R5 historical reconciliation | tool-063-r5-history-reconciliation-2026-11-29.md |
| 3 | Original requirements crosswalk | tool-063-original-requirements-crosswalk-2026-11-29.md |
| 4 | Independent atomic ledger | tool-063-atomic-ledger-2026-11-29.md + .csv |
| 5 | Safety and model assessment | tool-063-safety-model-assessment-2026-11-29.md |
| 6 | Strict contract report | tool-063-strict-contract-report-2026-11-29.md |
| 7 | Guarded pipeline report | tool-063-pipeline-report-2026-11-29.md |
| 8 | GENIUS / CORE report | tool-063-genius-core-report-2026-11-29.md |
| 9 | Privacy and data flow | tool-063-privacy-dataflow-2026-11-29.md |
| 10 | Test logs | tool-063-test-log-2026-11-29.md, focused-tests.log, tsc.log, eslint.log |
| 11 | Build / route summary | tool-063-build-summary-2026-11-29.md, tool-063-build.log |
| 12 | EN/AR browser evidence | tool-063-browser-evidence-2026-11-29.md, browser-evidence.json, 14 PNGs |
| 13 | Change-impact matrix | tool-063-change-impact-2026-11-29.md + before-after CSV |
| 14 | SHA256SUMS | SHA256SUMS + SHA256SUMS.verify.log |
| 15 | Final closure | tool-063-final-closure-2026-11-29.md |
| 16 | Open gates / owner decisions | tool-063-open-gates-2026-11-29.md |

## Supporting files

| File | Purpose |
|---|---|
| tool-063-evidence-ledger-2026-11-29.md | 90-row ledger summary and scoring method |
| source-sha.json | 20 committed source blobs with SHA-256 |
| tool-063-before-after-sha-2026-11-29.csv | per-file before/after bytes and hashes |
| tool-063-git-sync-2026-11-29.md | branch, commit and push verification |
| tool-063-historical-preservation-2026-11-29.md | 056–061 manifest re-verification, 185/185 evidence entries |
| historical-056-061-check.json / .log | raw preservation check output |
| route-probe.json / route-probe.log | production route status and content checks |
| route-en.html / route-ar.html | captured server HTML |
| browser-capture.cjs / route-probe.cjs | reproducible capture scripts |
| browser-capture.log / server.log | capture and server logs |
| tool-063-build.log | clean production build output |

## Counts

- 14 browser snapshots + 14 screenshots = 28 browser evidence entries.
- 10 test files / 77 tests.
- 20 changed source files.
- 90 ledger rows: 3 N/A, 87 applicable, 82 pass, 4 blocked, 1 owner.
- 0 console errors, 0 browser failures, 0 health network requests.

## Reading order

1. R0 and R5 for baseline and history.
2. Safety/model and open gates for scope and blockers.
3. Atomic ledger for every row and score.
4. Contract, pipeline, GENIUS and privacy for architecture.
5. Tests, build and browser for evidence.
6. Closure for the final status.
