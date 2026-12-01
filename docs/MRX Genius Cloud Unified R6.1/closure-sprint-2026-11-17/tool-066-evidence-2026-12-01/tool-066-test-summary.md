# Tool 066 — test and verification summary

Source commit `7dacdefe4d83fff5418e539667be7e1ad8c7f4fb` (tree `9dab6e4fdf335c27ce972b0004a3681a3fea026e`).

## Focused 066 tests — 44/44

| Suite | Tests | Result |
|---|---:|---|
| Engine | 6 | PASS |
| Schema | 9 | PASS |
| Contract | 13 | PASS |
| Pipeline | 5 | PASS |
| UI | 10 | PASS |
| DEGRADED | 1 | PASS |

Log: `focused-tests-066.log`.

## Shared integration — 36/36

Batch 066–070 (5), manifest (6), AI suppression (7), header/locale (18). Log: `shared-tests-066.log`.

## Exact-commit verification — 62/62

A clean detached worktree at `52e036c9` was loaded with only the 20 source blobs from `7dacdefe`, then tested: 9 files, 62 tests PASS. Log: `isolated-tree-tests.log`.

## Historical R5 regression — 223/223

A separate clean worktree at the sealed 065 tip `e8408c2e9c50b5fa00ab113ff119dc39e1b26812` ran the 056–065 suites: 33 files, 223 tests PASS. Log: `historical-056-065-tests.log`. The current worktree’s pre-existing unrelated dirty 056/061 files were not used or modified.

## Static and production gates

| Gate | Command | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | exit 0 (`tsc-066.log`) |
| ESLint scoped | `npx eslint --no-warn-ignored ...` | exit 0 (`eslint-066.log`) |
| Production build (isolated exact tree) | `npx next build` | exit 0, compiled (`isolated-tree-build-result.log`) |

## HTTP and browser gates

- EN 200, AR 200, flat legacy 308 to canonical route.
- 14 snapshots and 14 screenshots: EN/AR at 1440 and 390, EMPTY/PARTIAL/INVALID/FULL/what-if.
- 0 console errors, 0 health API requests, 0 health external requests, no horizontal overflow, export disabled until FULL.
- All 12 boxes and 5 fields present in every snapshot.
- Logs: `route-probe.json`, `route-probe.log`, `browser-capture.log`, `browser-evidence.json`.

## Count discipline

44 + 36 + 223 = 303 test executions. The 62 exact-tree tests overlap the focused sets and are reported as an additional gate, not added as 62 unique tests. Historical tests ran at the sealed 065 tip, not against the dirty current worktree.
