# Tool 072 — Test Matrix

All commands were executed in `E:\MrXSteroid-worktrees\tool072-build`. Logs are under `logs/`.

## Focused Tool 072 suite — 62/62 PASS

| File | Tests | Result |
|---|---:|---|
| `lib/tools/schemas/tool-072-systemic-inflammation-calculator.test.ts` | 10 | PASS |
| `lib/tools/engines/tool-072-systemic-inflammation-calculator.test.ts` | 6 | PASS |
| `lib/tools/r6/tool-072-systemic-inflammation-calculator-contract.test.ts` | 11 | PASS |
| `lib/tools/r6/tool-072-systemic-inflammation-calculator-pipeline.test.ts` | 10 | PASS |
| `lib/tools/r6/tool-072-i18n.test.ts` | 5 | PASS |
| `lib/tools/r6/tool-072-privacy.test.ts` | 5 | PASS |
| `components/tools/tool-072-systemic-inflammation-calculator.test.tsx` | 10 | PASS |
| `lib/tools/adapters/tool-071-075-batch.test.ts` | 5 | PASS |
| **Total** | **62** | **PASS** |

Command:

```
npx vitest run lib/tools/schemas/tool-072-systemic-inflammation-calculator.test.ts \
  lib/tools/engines/tool-072-systemic-inflammation-calculator.test.ts \
  lib/tools/r6/tool-072-systemic-inflammation-calculator-contract.test.ts \
  lib/tools/r6/tool-072-systemic-inflammation-calculator-pipeline.test.ts \
  lib/tools/r6/tool-072-i18n.test.ts lib/tools/r6/tool-072-privacy.test.ts \
  components/tools/tool-072-systemic-inflammation-calculator.test.tsx \
  lib/tools/adapters/tool-071-075-batch.test.ts
```

Raw log: `tool-072-focused-vitest.log` (8 files, 62 tests).

## Affected regression — 113/113 PASS

| File | Tests | Relevance |
|---|---:|---|
| `components/tools/tool-061-080-header-preferences.test.tsx` | 18 | Tool 072 title/locale |
| `lib/tools/r6/manifest.test.ts` | 7 | R6 exemption and GENIUS |
| `lib/tools/r6/phase2-manifest.test.ts` | 4 | Manifest integrity |
| `lib/tools/r6/p03-gate-structural.test.ts` | 31 | Structural gates |
| `components/smarttools/SmartToolsAIExperience.test.tsx` | 14 | AI suppression |
| `lib/tools/r6/tool-071-antioxidant-manager-contract.test.ts` | 13 | Previous tool contract |
| `lib/tools/r6/tool-071-antioxidant-manager-pipeline.test.ts` | 8 | Previous tool pipeline |
| `lib/tools/schemas/tool-071-antioxidant-manager.test.ts` | 10 | Previous tool schema |
| `components/tools/tool-071-antioxidant-manager.test.tsx` | 8 | Previous tool UI |
| **Total** | **113** | **PASS** |

Raw log: `logs/tool-072-regression.log` (9 files, 113 tests).

## Static and build checks

| Check | Command | Result | Log |
|---|---|---|---|
| TypeScript | `npx tsc --noEmit` | exit 0 | `logs/tool-072-typecheck.log` |
| Scoped ESLint | `npx eslint <10 changed source files>` | 0 errors | `logs/tool-072-eslint.log` |
| Production build | `npm run build` | exit 0 | `logs/tool-072-build.log` |
| Route checks | `artifacts/tool-072-route-check.ps1` | 5/5 | `logs/tool-072-route-check.json` |
| Browser | `artifacts/tool-072-capture.mjs` | 59/59 | `logs/tool-072-browser-run.txt` |

## Not run

- Full repository Vitest suite.
- Playwright project suite (repository does not install Playwright locally).
- Production/preview deployment or E4 hosted evidence.
- E5 independent audit.
- Any deploy, database, migration, RLS or Supabase check.

No green result is claimed for any unexecuted suite.
