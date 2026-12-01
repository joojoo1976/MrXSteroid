# Tool 066 — evidence package index

| # | Evidence | File |
|---:|---|---|
| 1 | R0 read-only baseline and parent hashes | `tool-066-r0-forensic-baseline-2026-12-01.md`, `tool-066-r0-hashes.json` |
| 2 | R5 history and clean 065-tip regression | `tool-066-r5-history.md`, `tool-066-r5-history.json`, `historical-056-065-tests.log` |
| 3 | Atomic 87-row requirements ledger | `tool-066-requirements-ledger.csv`, `tool-066-requirements-summary.md` |
| 4 | Schema, engine, contract, pipeline tests | `focused-tests-066.log` |
| 5 | UI and DEGRADED tests | `focused-tests-066.log`; 11 UI/DEGRADED tests |
| 6 | Shared batch/manifest/AI/header tests | `shared-tests-066.log` |
| 7 | Typecheck, lint, production build | `tsc-066.log`, `eslint-066.log`, `isolated-tree-build-result.log` |
| 8 | EN/AR/legacy route probe | `route-probe.json`, `route-probe.log`, `route-en.html`, `route-ar.html` |
| 9 | Browser states and screenshots | `browser-evidence.json`, `browser-capture.log`, 14 PNG files |
| 10 | Privacy/network assertions | `browser-evidence.json` (0 health API, 0 health external, no health storage leak) |
| 11 | EN/AR parity | `i18n/tool-066-estrogen-sensitivity-manager.json` 129/129 |
| 12 | GENIUS-12 / CORE-5 crosswalk | `tool-066-genius-core-crosswalk.md` |
| 13 | Original R6.1 prompt conformance | `tool-066-original-prompt-conformance.md` |
| 14 | R1–R8 crosswalk and gate status | `tool-066-r1-r8-crosswalk.md`, `tool-066-gate-status.md` |
| 15 | Source manifest, SHA before/after, commit | `tool-066-source-manifest.json`, `tool-066-source-sha.json`, `tool-066-before-after-sha.csv`, `tool-066-commit.log` |
| 16 | Evidence integrity | `SHA256SUMS`, `SHA256SUMS.verify.log`, `tool-066-push.log`, `tool-066-remote-tip.log` |

## Package rules

- The ledger is the source of truth for the 87 applicable rows.
- Gate statuses (E4/E5/Owner/Release) are separate and never counted as PASS.
- Browser evidence was captured from the exact source commit tree on port 3103, not from unrelated dirty worktree changes.
- Historical tests were run in a clean detached worktree at the sealed 065 tip.
