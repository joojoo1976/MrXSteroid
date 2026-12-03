# Batch 37 Discovery — Evidence Index

**Baseline:** `dcc58096ce64c4315efcd080d23e76012bfa4d95` (tree `a82731387d7452595703a950faf4bb0a763fa214`)

| # | Artifact | What it proves |
| ---: | --- | --- |
| 1 | `tool-077-r0-crosswalk-2026-12-03.md` | 14-file inventory, findings F1–F12, preserved behaviour, gap list |
| 2 | `tool-077-r5-crosswalk-2026-12-03.md` | P1–P10 dispositions; no proposal implemented |
| 3 | `tool-078-r0-crosswalk-2026-12-03.md` | 14-file inventory, findings F1–F13, including the 0–100 vs 0–25 contradiction |
| 4 | `tool-078-r5-crosswalk-2026-12-03.md` | P1–P10 dispositions |
| 5 | `tool-079-r0-discovery-2026-12-03.md` | Independent discovery, findings F1–F11, **Batch 17 condition** |
| 6 | `tool-079-r5-crosswalk-2026-12-03.md` | P1–P10 dispositions and 079-specific blockers |
| 7 | `batch37-acceptance-requirements-2026-12-03.md` | What “Batch 37 accepted” means, criteria mapping, dependency chains |
| 8 | `owner-decision-request-2026-12-03.md` | D-1…D-5 decision options; no decision recorded |
| 9 | `executable-tools-scan-2026-12-03.md` | No tool is executable without a blocked gate |
| 10 | `claims-suppression-2026-12-03.md` | 26 claims inventoried; 0 approved; all marked for removal/rework when authorised |
| 11 | `artifacts/tool-077-r0-hashes.json` | Per-file SHA-256 and 8 verified byte copies |
| 12 | `artifacts/tool-078-r0-hashes.json` | Same for 078 |
| 13 | `artifacts/tool-079-r0-hashes.json` | Same for 079 |
| 14 | `artifacts/batch37-gate-analysis.json` | Machine-readable gate graph, B37 outstanding items |
| 15 | `artifacts/executable-tools-scan.json` | Machine-readable scan |
| 16 | `artifacts/logs/r0-focused-tests.log` | 4 files / 11 tests PASS |
| 17 | `artifacts/logs/r0-tsc.log` | TypeScript exit 0 |
| 18 | `artifacts/tool-0xx-r0-source/` | Byte-identical source copies (8 per tool) |
| 19 | `artifacts/shared-context/` | Byte copies of registry, categories, catalog, legacy routes, R6 manifest, AI experience |
| 20 | `SHA256SUMS.txt` | Integrity of the whole package |

## What this package does not contain — and why

| Absent evidence | Reason |
| --- | --- |
| Implementation report, source diffs, before/after hashes | No implementation was authorised; no source changed |
| Atomic ledger with PASS numerator | There is no implementation to ledger; a ledger of legacy code would be a status claim |
| Browser/browser-matrix evidence | No Preview or deployment; E4 is not attempted |
| Focused test growth | Tests were run for baseline only (11 tests), not written |
| E4 / E5 / owner acceptance / release | Out of scope; all remain open |
