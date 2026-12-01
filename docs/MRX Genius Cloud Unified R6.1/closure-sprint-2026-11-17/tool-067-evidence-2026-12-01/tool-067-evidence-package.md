# Tool 067 — evidence package index (19 parts)

Package root: docs/MRX Genius Cloud Unified R6.1/closure-sprint-2026-11-17/tool-067-evidence-2026-12-01/

| Part | Document / artifact | What it proves |
|---:|---|---|
| 1 | tool-067-evidence-package.md (this file) | Package map and reading order |
| 2 | tool-067-r0-forensic-baseline-2026-12-01.md | R0 identity, six pre-write hashes, legacy findings |
| 3 | tool-067-r5-history-reconciliation-2026-12-01.md | 40-row Original → Historical → Current → Evidence → Gap |
| 4 | tool-067-r1-r8-crosswalk.md | R1–R8 counts 4/7/4/14/2/12/7/10 = 60 |
| 5 | tool-067-original-prompt-conformance.md | Brief requirement-by-requirement |
| 6 | tool-067-source-manifest.json; tool-067-source-sha.json; tool-067-before-after-sha.csv | Exact files, tree, before/after hashes, 066 preservation |
| 7 | tool-067-architecture-pipeline-report.md | Schema, engine, result validation, descriptive extension, canonical output |
| 8 | tool-067-genius-core-crosswalk.md | 12 boxes, CORE-5 mapping, N/A and what-if boundary |
| 9 | tool-067-safety-claims.md | 17 E0 claims, 6 safety items, 5 limits |
| 10 | tool-067-medical-source-register.md | Arithmetic definitions, external review, exact-range search |
| 11 | tool-067-math-units-report.md | x10 conversion, dimensionless quotient, precision, examples |
| 12 | tool-067-privacy-boundary.md | No storage, no health network, no AI, local CSV |
| 13 | tool-067-test-summary.md; focused-tests-067.log; shared-tests-067.log; exact-commit-tests.log | 42 + 37 = 79 tests |
| 14 | tool-067-static-gates.md; tsc-067.log; eslint-067.log; isolated-tree-build*.log | Build, typecheck, lint, source governance |
| 15 | tool-067-browser-evidence-summary.md; browser-evidence.json; 20 PNGs | EN/AR desktop/mobile five states |
| 16 | tool-067-shared-change-impact.md | Six shared edits and non-changes |
| 17 | tool-067-requirements-ledger.csv; tool-067-requirements-summary.md | 60 atomic rows and strict score |
| 18 | tool-067-gate-status.md | E4 BLOCKED, E5 NOT RUN, owner PENDING, NOT RELEASED |
| 19 | tool-067-summary-2026-12-01.md; SHA256SUMS; SHA256SUMS.verify.log | Final summary and package integrity |

## Supporting raw artifacts

- route-probe.cjs / route-probe.json / route-probe.log / route-en.html / route-ar.html
- browser-capture.cjs / browser-capture.log
- tool-067-source-manifest.json / tool-067-source-sha.json / tool-067-before-after-sha.csv
- server-start.log / isolated-tree-build.log / isolated-tree-build-result.log
- static-scan.log / tsc-067.log / eslint-067.log

## Reading order for a reviewer

1. Summary and gate status.
2. R0 baseline and R5 reconciliation.
3. Ledger and R1–R8 crosswalk.
4. Math/medical source register and claims.
5. Test/build/browser logs.
6. Hashes and source manifest.

## Manifest coverage

SHA256SUMS covers the 65 artifacts that were fixed before the evidence commit. It excludes itself, SHA256SUMS.verify.log, and the post-commit records tool-067-evidence-commit.log and tool-067-push.log. The verification log records 65 checked files and 0 mismatches.

## Status line

E3-LOCAL 60/60 PASS · E4 BLOCKED · E5 NOT RUN · OWNER PENDING · **NOT RELEASED**.
