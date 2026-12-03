# Tool 074 — Evidence Index (R0–R8)

| Layer | Evidence | Result |
| --- | --- | --- |
| R0 Discovery | `tool-074-r0-crosswalk-2026-12-03.md`; `tool-074-r0-hashes.json`; `artifacts/tool-074-r0-source/` | 14 hashes, 8 byte-identical copies, F1–F11 |
| R1 Ledger | `tool-074-atomic-ledger.md` / `.csv` / `-summary.json` | 65 PASS / 1 FAIL_BASELINE / 4 BLOCKED / 1 PENDING = 91.55% |
| R2 Contracts | `tool-074-r2-contract-pipeline.md` | six guarded stages, strict schemas, no raw passthrough |
| R3 Engine | `tool-074-r3-engine.md` | AHA categories, MAP, PP; boundaries verified |
| R4 UI | `tool-074-r4-ui.md` | EMPTY/PARTIAL/INVALID/FULL/DEGRADED; EN/AR; 390/1440 |
| R5 Proposals | `tool-074-r5-crosswalk.md` | P1–P10 explicitly decided |
| R6 GENIUS | `tool-074-r6-genius.md` | 12 fixed boxes; CORE at 2,3,7,9,12; no duplicate shell |
| R7 Privacy/Safety | `tool-074-privacy-boundary.md`; `tool-074-claims-suppression.md`; `tool-074-release-gates.md`; `docs/SMARTTOOLS_TOOL_074_BP_TRACKER_SOURCES.md` | 0 health requests; 8 claims suppressed; E3-local |
| R8 Tests/Browser | `tool-074-test-matrix.md`; `tool-074-browser-verification.md`; `tool-074-regression-diff.md`; `logs/`; `artifacts/tool-074-browser-matrix.json`; `artifacts/tool-074-route-check.json` | 96/96 focused; 51/51 browser; 5/5 routes; full suite FAIL_BASELINE |
| Change impact | `tool-074-change-impact-matrix.md` | 21 production/test files; no DB/RLS/migration/dependency |
| Closure | `tool-074-closure-report.md`; `README.md`; `SHA256SUMS` | NOT RELEASED; E3-local; owner gates open |

## Additional evidence

- `tool-074-design-decisions.md` — scope and safety rationale.
- `tool-074-i18n-parity.md` — 98/98 keys and RTL.
- `tool-074-merge-verification.md` — added after the normal merge.
- `logs/focused-final.log`, `logs/typecheck-final.log`, `logs/eslint-final.log`, `logs/build-final.log`, `logs/regression-final.log`, `logs/regression-rerun.log`, `logs/browser-final.log`, `logs/merge-tree-focused.log`, `logs/merge-tree-tsc.log`.
