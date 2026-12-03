# Tool 075 — Test Matrix

## Focused suite

Command: see `logs/focused.log`. Result: **10 files, 76/76 passed, 0 failed**.

| Test file | Tests | Focus |
| --- | ---: | --- |
| `lib/tools/schemas/tool-075-arterial-health-manager.test.ts` | 7 | strict input/output, bounds, required BP, N/A literals |
| `lib/tools/engines/tool-075-arterial-health-manager.test.ts` | 6 | arithmetic, exact AHA boundaries, ratios, age/smoking invariance |
| `lib/tools/r6/tool-075-arterial-health-manager-contract.test.ts` | 8 | EMPTY/PARTIAL/INVALID/FULL, Arabic digits, CSV, field contract |
| `lib/tools/r6/tool-075-arterial-health-manager-pipeline.test.ts` | 6 | canonical envelope, echo, N/A mapping, rejection paths |
| `lib/tools/r6/tool-075-arterial-health-manager-privacy.test.ts` | 6 | no storage/network/AI/draft/1970/z.any; shell exclusions |
| `lib/tools/r6/tool-075-arterial-health-manager-i18n.test.ts` | 5 | 116/116 parity, categories, N/A, cross links |
| `components/tools/tool-075-arterial-health-manager.dom.test.tsx` | 9 | EMPTY/PARTIAL/INVALID/FULL/severe, EN/AR, GENIUS, no storage |
| `lib/tools/adapters/tool-071-075-batch.test.ts` | 5 | Tool 071–075 canonical adapter envelopes |
| `lib/tools/r6/manifest.test.ts` | 7 | 268 catalog, 075 exemption, 12-box construction |
| `components/smarttools/SmartToolsAIExperience.test.tsx` | 17 | 075 excluded from shared AI explainer |

## Browser matrix

- `artifacts/tool-075-browser-matrix.json`: **14 scenarios, 66/66 checks passed**, 0 console errors, 0 sensitive network requests, 0 health/AI requests.
- Viewports: 1440×900 and 390×844; EN and AR; EMPTY, PARTIAL, INVALID, normal, lipids, severe, mobile, export, GENIUS.

## Static verification

| Gate | Command | Result | Evidence |
| --- | --- | --- | --- |
| Typecheck | `npx tsc --noEmit` | exit 0 | `logs/typecheck.log` |
| Scoped lint | `npx eslint --no-warn-ignored ...` | exit 0, 0 errors | `logs/eslint.log` |
| Production build | `npm run build` | exit 0; route present | `logs/build.log` |
| Routes | route-check script | 6/6 | `artifacts/tool-075-route-check.json` |
| Full suite | `npx vitest run` | 54 failed / 7454 passed / 5 skipped; 0 Tool 075 failures | `logs/full-suite.log`; `tool-075-regression-diff.md` |
| GitHub Pages docs workflow | GitHub Actions | post-merge **FAIL_BASELINE**; Tool 075 marker fixed, remaining R5 failure matches baseline | `tool-075-merge-verification.md` |

## Full-suite caveat

The full repository is not green. The regression row is **FAIL_BASELINE**, not PASS. Four failing files that were not in the earlier baseline file set passed when rerun in isolation; this is recorded without claiming the full suite is clean.
