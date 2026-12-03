# Tool 075 — Full Regression Delta

## Runs

| Run | Command | Test files | Tests | Result |
| --- | --- | --- | --- | --- |
| Tool 074 final rerun (baseline) | `npx vitest run --reporter=dot` | 811 (24 failed / 786 passed / 1 skipped) | 7,468 (46 failed / 7,417 passed / 5 skipped) | baseline |
| Tool 075 full suite | `npx vitest run` | 817 (28 failed / 788 passed / 1 skipped) | 7,513 (54 failed / 7,454 passed / 5 skipped) | full suite evidence |

Logs: `logs/full-suite.log`, `logs/full-suite.exit.txt` (exit 1), `../tool-074-evidence-2026-12-03/logs/regression-final.log`.

## File-level comparison

- Baseline failing test files (unique): **25**.
- Tool 075 run failing test files (unique): **28**.
- Files in Tool 075 run but not in baseline: `app/smarttools/page.test.tsx`, `components/tools/tool-039-liver-enzyme-tracker.history.test.tsx`, `tests/integration/checkoutCountryRouting.test.ts`, `tests/security/securityHardeningPosture.test.ts`.
- File in baseline but not in Tool 075 run: `lib/tools/r6/p03-runtime-negative-coverage.test.ts`.

## Isolated reruns

All four "new" failing files passed when rerun alone:

```
npx vitest run app/smarttools/page.test.tsx components/tools/tool-039-liver-enzyme-tracker.history.test.tsx tests/integration/checkoutCountryRouting.test.ts tests/security/securityHardeningPosture.test.ts
```

Log: `logs/new-failures-isolated.log` — exit 0.

## Classification

- **0 Tool 075 test failures** in the full suite. All Tool 075 test files passed.
- The full suite is **not green**. The 54 failures include known baseline failures and load-sensitive/time-sensitive failures that passed in isolation.
- Because the full run contains failures not present as a clean file-level subset in that run, the regression row is recorded as **FAIL_BASELINE** with evidence, not PASS. It is not a Tool 075 regression by isolated rerun evidence, but the full repository remains ungreen and cannot be claimed clean.

## Tool 075 focused result

`logs/focused.log`: **10 files, 76/76 passed** (contract 8, schema 7, pipeline 6, engine 6, batch adapter 5, i18n 5, privacy 6, DOM 9, manifest 7, SmartTools AI experience 17).
