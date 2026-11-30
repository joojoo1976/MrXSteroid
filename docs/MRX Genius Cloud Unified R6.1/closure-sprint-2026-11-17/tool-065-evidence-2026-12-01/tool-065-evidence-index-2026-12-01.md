# Tool 065 — evidence package index (2026-12-01)

The package contains the 16 required items plus machine-readable raw evidence.

| # | Required item | File |
|---:|---|---|
| 1 | R0 forensic baseline | `tool-065-r0-forensic-baseline-2026-12-01.md` |
| 2 | R5 historical reconciliation | `tool-065-r5-history-reconciliation-2026-12-01.md` |
| 3 | Original requirements crosswalk | `tool-065-original-requirements-crosswalk-2026-12-01.md` |
| 4 | Independent atomic ledger | `tool-065-atomic-ledger-2026-12-01.md` / `.csv` |
| 5 | Safety and model assessment | `tool-065-safety-model-assessment-2026-12-01.md` |
| 6 | Strict contract report | `tool-065-strict-contract-report-2026-12-01.md` |
| 7 | Pipeline report | `tool-065-pipeline-report-2026-12-01.md` |
| 8 | GENIUS / CORE report | `tool-065-genius-core-report-2026-12-01.md` |
| 9 | Privacy report | `tool-065-privacy-report-2026-12-01.md` |
| 10 | Test logs | `tool-065-test-log-2026-12-01.md` + `focused-tests.log` + `tsc.log` + `eslint.log` |
| 11 | Build / TS / ESLint | `tool-065-build-summary-2026-12-01.md` + `build.log` |
| 12 | EN/AR browser evidence | `tool-065-browser-evidence-2026-12-01.md` + 14 screenshots |
| 13 | Change-impact matrix | `tool-065-change-impact-2026-12-01.md` |
| 14 | SHA256SUMS | `tool-065-sha256-report-2026-12-01.md` + `SHA256SUMS` + `SHA256SUMS.verify.log` |
| 15 | Final closure | `tool-065-final-closure-2026-12-01.md` |
| 16 | Open gates / owner decisions | `tool-065-open-gates-2026-12-01.md` |

## Raw evidence

- `route-probe.json`, `route-probe.log`, `route-en.html`, `route-ar.html`
- `browser-evidence.json`, `browser-capture.log`, `browser-capture.cjs`
- `source-sha.json`, `tool-065-before-after-sha-2026-12-01.csv`
- `tool-065-r0-hashes.json`
- `historical-056-064-check.json`, `.log`
- `server-065.log`, `source-commit.log`

## Integrity

`SHA256SUMS` covers every regular file in this directory except itself and its verify log. Verification is recorded in `SHA256SUMS.verify.log`.

