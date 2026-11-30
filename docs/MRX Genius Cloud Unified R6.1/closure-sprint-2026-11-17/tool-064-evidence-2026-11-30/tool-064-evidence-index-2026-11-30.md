# Tool 064 — evidence package index (2026-11-30)

The package contains the 16 required items plus machine-readable raw evidence.

| # | Required item | File |
|---:|---|---|
| 1 | R0 forensic baseline | `tool-064-r0-forensic-baseline-2026-11-30.md` |
| 2 | R5 historical reconciliation | `tool-064-r5-history-reconciliation-2026-11-30.md` |
| 3 | Original requirements crosswalk | `tool-064-original-requirements-crosswalk-2026-11-30.md` |
| 4 | Independent atomic ledger | `tool-064-atomic-ledger-2026-11-30.md` / `.csv` |
| 5 | Safety and model assessment | `tool-064-safety-model-assessment-2026-11-30.md` |
| 6 | Strict contract report | `tool-064-strict-contract-report-2026-11-30.md` |
| 7 | Pipeline report | `tool-064-pipeline-report-2026-11-30.md` |
| 8 | GENIUS / CORE report | `tool-064-genius-core-report-2026-11-30.md` |
| 9 | Privacy report | `tool-064-privacy-report-2026-11-30.md` |
| 10 | Test logs | `tool-064-test-log-2026-11-30.md` + `focused-tests.log` + `tsc.log` + `eslint.log` |
| 11 | Build / TS / ESLint | `tool-064-build-summary-2026-11-30.md` + `tool-064-build.log` |
| 12 | EN/AR browser evidence | `tool-064-browser-evidence-2026-11-30.md` + 14 snapshots/screenshots |
| 13 | Change-impact matrix | `tool-064-change-impact-2026-11-30.md` |
| 14 | SHA256SUMS | `SHA256SUMS` + `SHA256SUMS.verify.log` |
| 15 | Final closure | `tool-064-final-closure-2026-11-30.md` |
| 16 | Open gates / owner decisions | `tool-064-open-gates-2026-11-30.md` |

## Raw evidence

- `route-probe.json`, `route-probe.log`, `route-en.html`, `route-ar.html`
- `browser-evidence.json`, `browser-capture.log`, `browser-capture.cjs`
- `source-sha.json`, `tool-064-before-after-sha-2026-11-30.csv`
- `tool-064-r0-hashes.json`
- `historical-056-063-check.json`, `.log`
- `server-064.log`

## Integrity

`SHA256SUMS` covers every regular file in this directory except itself and its verify log. Verification is recorded in `SHA256SUMS.verify.log`.
