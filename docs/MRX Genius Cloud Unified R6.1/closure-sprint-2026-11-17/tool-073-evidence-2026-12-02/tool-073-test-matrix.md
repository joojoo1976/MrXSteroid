# Tool 073 — Test Matrix

| Suite | File | Tests | Result |
| --- | --- | ---: | --- |
| Schema | `lib/tools/schemas/tool-073-immune-system-optimizer.test.ts` | 11 | PASS |
| Engine | `lib/tools/engines/tool-073-immune-system-optimizer.test.ts` | 7 | PASS |
| Contract | `lib/tools/r6/tool-073-immune-system-optimizer-contract.test.ts` | 11 | PASS |
| Pipeline | `lib/tools/r6/tool-073-immune-system-optimizer-pipeline.test.ts` | 10 | PASS |
| i18n | `lib/tools/r6/tool-073-i18n.test.ts` | 5 | PASS |
| Privacy | `lib/tools/r6/tool-073-privacy.test.ts` | 5 | PASS |
| UI | `components/tools/tool-073-immune-system-optimizer.test.tsx` | 10 | PASS |
| Batch adapter | `lib/tools/adapters/tool-071-075-batch.test.ts` | 5 | PASS |
| R6 manifest | `lib/tools/r6/manifest.test.ts` | 7 | PASS |
| Shared AI exclusion | `components/smarttools/SmartToolsAIExperience.test.tsx` | 15 | PASS |

## Focused run

- Command: `npx vitest run <the ten files above>`.
- Result: **10 files passed, 86 tests passed, 0 failed**.
- Log: `logs/focused.log`, exit code 0.

## Scoped compatibility run

- 36 files, **312 passed / 312**.
- The two stale catalog-count files were corrected to the measured canonical shape (`268 implemented + 0 planned`) in `tool-073-change-impact-catalog-count.md`; production code was untouched.

## Full repository run

- Result: **7372 passed, 47 failed, 5 skipped (7424)**.
- Every Tool 073 test file passed inside that run.
- **No full-repository green is claimed.** The 47 failures are outside Tool 073; four of the baseline failures were reproduced directly in `logs/non-tool073-failures.log`. The remainder are legacy DOM/evidence failures of the base branch and were not all triaged.

## Static gates

- `npx tsc --noEmit` — exit 0 (`logs/typecheck.log`).
- `npx eslint <Tool 073 and touched shared files>` — exit 0 (`logs/eslint.log`).
- `npx next build` — exit 0 (`logs/build.log`).
- Route matrix — **5/5** (`artifacts/tool-073-route-check.json`).

## Scope boundary

The tests prove the descriptive contract, fail-closed validation, suppressed clinical fields and privacy boundary. They do **not** prove clinical validity, predictive value or fitness for medical use.
