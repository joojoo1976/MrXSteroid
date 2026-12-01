# Tool 067 — test summary

Date: 2026-12-01
Worktree: E:\MrXSteroid-worktrees\tool067-verify (clean, commit 622f3375259890fc6b0fa49c9ad8fb9ed41ff09d)
Node: see isolated-tree-tests.log; Vitest 4.1.10.

## Result

| Suite | Files | Tests | Result | Log |
|---|---:|---:|---|---|
| Focused 067 | 6 | 42 | PASS | focused-tests-067.log |
| Shared integration | 4 | 37 | PASS | shared-tests-067.log |
| Combined exact commit | 10 | 79 | PASS | exact-commit-tests.log |
| TypeScript | — | — | exit 0 | tsc-067.log |
| Scoped ESLint | — | — | exit 0 | eslint-067.log |
| Production build | — | — | exit 0, BUILD_ID 8__ifZf0CoYevHF_CAGP- | isolated-tree-build-result.log |

## Focused 067 breakdown

| File | Tests | Coverage |
|---|---:|---|
| lib/tools/schemas/tool-067-estrogen-balance-calculator.test.ts | 7 | Strict input/result/output, bounds, finite, extra keys |
| lib/tools/engines/tool-067-estrogen-balance-calculator.test.ts | 7 | x10 conversion, quotient, rounding, guards |
| lib/tools/r6/tool-067-estrogen-balance-calculator-contract.test.ts | 11 | Parser, Arabic digits, states, claims, CSV, capability |
| lib/tools/r6/tool-067-estrogen-balance-calculator-pipeline.test.ts | 7 | Guarded pipeline, N/A, findings, envelope, alias |
| components/tools/tool-067-estrogen-balance-calculator.test.tsx | 9 | Five states, GENIUS, export, storage, AR |
| components/tools/tool-067-estrogen-balance-calculator.degraded.test.tsx | 1 | Forced DEGRADED |
| **Total** | **42** |  |

## Shared breakdown

| File | Tests | Coverage |
|---|---:|---|
| lib/tools/adapters/tool-066-070-batch.test.ts | 5 | 066–070 batch integration, 067 quotient 200 |
| lib/tools/r6/manifest.test.ts | 6 | 12-box order, exemption, unknown slug |
| components/smarttools/SmartToolsAIExperience.test.tsx | 8 | 067 AI suppression |
| components/tools/tool-061-080-header-preferences.test.tsx | 18 | 061–080 locale/metadata integration |
| **Total** | **37** |  |

## What is not claimed

- No code-coverage percentage is claimed.
- Tests are E3-local, not E4 hosted runtime or E5 release.
- The browser run is local exact-commit production runtime, not authorized hosted E4.
- The Supabase environment warning is recorded separately.
