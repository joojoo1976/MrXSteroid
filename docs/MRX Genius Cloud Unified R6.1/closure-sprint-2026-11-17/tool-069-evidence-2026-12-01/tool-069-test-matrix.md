# Tool 069 — Test Matrix

- Runner: Vitest 4.1.10
- Files: **8 passed**
- Tests: **63 passed, 0 failed, 0 skipped**
- Duration: 16.43s
- Log: `logs/tool-069-test-output.txt`

## Breakdown

| Suite | Environment | Tests |
| --- | --- | ---: |
| `lib/tools/engines/tool-069-detoxification-optimizer.test.ts` | node | 7 |
| `lib/tools/schemas/tool-069-detoxification-optimizer.test.ts` | node | 7 |
| `lib/tools/r6/tool-069-detoxification-optimizer-contract.test.ts` | node | 11 |
| `lib/tools/r6/tool-069-detoxification-optimizer-pipeline.test.ts` | node | 8 |
| `components/tools/tool-069-detoxification-optimizer.test.tsx` | jsdom | 9 |
| `lib/tools/r6/manifest.test.ts` | node | 6 |
| `components/smarttools/SmartToolsAIExperience.test.tsx` | jsdom | 10 |
| `lib/tools/adapters/tool-066-070-batch.test.ts` | node | 5 |
| **Focused total** |  | **42** |
| **Shared/cross-tool total** |  | **21** |
| **Grand total** |  | **63** |

## Focused coverage

- Engine: exact echo, decimal/integer validation, boolean preservation, alias behavior.
- Schema: six-field bounds, strict rejection, descriptive output shape, 12 findings, CSV rows.
- Contract: EMPTY/PARTIAL/INVALID/READY, Arabic digits and separator, issue codes, state mapping, export gating.
- Pipeline: guard sequence, `NOT_AVAILABLE` enforcement, null range/confidence, canonical envelope.
- Component: no defaults, FULL output, 12 boxes/CORE-5, local export, no storage writes.

## Static checks

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npx tsc --noEmit` | **exit 0**, no diagnostics |
| Scoped ESLint | `npx eslint` on the 10 scoped 069/shared files | **exit 0**, no findings |

Logs: `logs/tool-069-typecheck.txt` and `logs/tool-069-lint.txt`.

No test was skipped, quarantined or marked expected-failure for the 069 suites.
