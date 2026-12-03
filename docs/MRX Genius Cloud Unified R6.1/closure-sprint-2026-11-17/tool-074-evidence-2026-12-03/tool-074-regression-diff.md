# Tool 074 — Full Regression Delta

## Runs

| Run | Command | Test files | Tests | Result |
| --- | --- | --- | --- | --- |
| Tool 073 baseline | full `vitest run` | 806 (25 failed / 780 passed / 1 skipped) | 7,424 (47 failed / 7,372 passed / 5 skipped) | recorded baseline |
| Tool 074 first full run | full `vitest run` | 811 (25 failed / 785 passed / 1 skipped) | 7,468 (47 failed / 7,416 passed / 5 skipped) | 0 Tool 074 failures |
| Tool 074 rerun | full `vitest run --reporter=dot` | 811 (24 failed / 786 passed / 1 skipped) | 7,468 (46 failed / 7,417 passed / 5 skipped) | **final regression evidence** |

Logs: `logs/regression-final.log`, `logs/regression-rerun.log`.

## Classification

- **0 Tool 074 test failures** in either full run. All eight Tool 074 test files passed.
- The rerun failure set is a **subset of the Tool 073 baseline failure set** at file level (33 unique failing test files vs 34 at baseline). No new failing file or test remained.
- One baseline failure, `tests/security/securityHardeningPosture.test.ts > no hardcoded ...`, passed in the rerun.
- The first run had one additional failure, `lib/tools/r6/p03-runtime-negative-coverage.test.ts > mismatched engine`. It passed 31/31 when rerun alone (`npx vitest run lib/tools/r6/p03-runtime-negative-coverage.test.ts`) and was absent from the full rerun. It is a load-sensitive baseline test, not a Tool 074 regression; the case does not import Tool 074.
- `Test Files 24 failed` is the count of files containing the 46 pre-existing failures, not 24 new Tool 074 failures.

## Why this row is FAIL_BASELINE, not PASS

The full repository is not green. Converting a 46-failure run into PASS because the failures pre-date this work would violate the ledger rule. The requirement “full repository has no new failures” is marked **FAIL_BASELINE** with the exact counts and the baseline comparison. It is not counted as PASS and is not a PASS_WITH_GAP.

## Tool 074 focused result

`logs/focused-final.log`: **11 files, 96/96 passed**, including schema, engine, contract, guarded pipeline, i18n, privacy, DOM, batch adapter, R6 manifest, shared header preferences and shared AI shell.
