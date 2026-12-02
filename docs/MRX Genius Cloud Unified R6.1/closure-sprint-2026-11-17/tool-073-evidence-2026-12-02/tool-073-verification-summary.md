# Tool 073 — Verification Summary

| Gate | Command | Exit | Result | Log |
| --- | --- | ---: | --- | --- |
| Focused tests | `npx vitest run <10 files>` | 0 | 86/86 | `logs/focused.log` |
| Typecheck | `npx tsc --noEmit` | 0 | clean | `logs/typecheck.log` |
| ESLint | `npx eslint <13 files>` | 0 | clean | `logs/eslint.log` |
| Build | `npx next build` | 0 | compiled successfully | `logs/build.log` |
| Routes | `tool-073-route-check.ps1` | 0 | 5/5 | `artifacts/tool-073-route-check.json` |
| Browser | `tool-073-capture.mjs` | 0 | 59/59 | `artifacts/tool-073-browser-matrix.json` |
| Scoped compatibility | `npx vitest run <36 files>` | 0 | 312/312 | `logs/regression-scope-after.log` |
| Full repository | `npx vitest run` | 1 | 7372/7424, 47 failed, **not green** | `logs/regression-final.log` |
| Baseline full run | `npx vitest run` on `main` @ e17e03c4 | 1 | 7662/7675 (dirty main checkout) | `logs/baseline-main-full.log` |
| Baseline non-073 reproduction | 7 baseline failing files | 1 | 4 reproduced | `logs/non-tool073-failures.log` |
| Catalog correction | 2 catalog files | 0 | 10/10 | `logs/catalog-after.log` |

The baseline run was executed in the `E:\MrXSteroid-main` checkout, which carried pre-existing uncommitted changes; it is recorded as context, not as a controlled baseline. The controlled comparison is the named-file reproduction above.
