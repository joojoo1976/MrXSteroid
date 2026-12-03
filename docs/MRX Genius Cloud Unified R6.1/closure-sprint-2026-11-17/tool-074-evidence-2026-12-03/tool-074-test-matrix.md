# Tool 074 — Test and Verification Matrix

## Focused suite — 96/96 PASS

Command: `npx vitest run` over the 11 files below. Log: `logs/focused-final.log`.

| File | Tests | What is proven |
| --- | ---: | --- |
| `lib/tools/schemas/tool-074-blood-pressure-tracker.test.ts` | 10 | strict input/output, bounds, reversed/non-finite rejection, exact echo, record ID, N/A literals, no `z.any` |
| `lib/tools/engines/tool-074-blood-pressure-tracker.test.ts` | 5 | all category boundaries including 180/120, 181/120 and 180/121; MAP and PP |
| `lib/tools/r6/tool-074-blood-pressure-tracker-contract.test.ts` | 10 | empty draft, 8 claims, 3 cross-links, CSV 16 rows, Arabic digits, no coercion, DEGRADED mapping |
| `lib/tools/r6/tool-074-blood-pressure-tracker-pipeline.test.ts` | 6 | six guarded stages, validated result, canonical output, no raw passthrough, failure envelope |
| `lib/tools/r6/tool-074-blood-pressure-tracker-i18n.test.ts` | 6 | EN/AR 98/98 keys, no placeholder, category parity, newline, cross-link reasons |
| `lib/tools/r6/tool-074-blood-pressure-tracker-privacy.test.ts` | 5 | no storage, DB, network, AI, fake timestamp; manifest exemption; AI exclusion |
| `components/tools/tool-074-blood-pressure-tracker.dom.test.tsx` | 8 | EMPTY/PARTIAL/INVALID/FULL, severe guidance, Arabic RTL, no history/rating |
| `lib/tools/adapters/tool-071-075-batch.test.ts` | 5 | Tool 074 adapter wraps the canonical envelope; shared batch not broken |
| `lib/tools/r6/manifest.test.ts` | 7 | Tool 074 exemption and 12-box GENIUS surface; no unknown-slug regression |
| `components/tools/tool-061-080-header-preferences.test.tsx` | 18 | Tool 074 follows global locale while retaining mmHg |
| `components/smarttools/SmartToolsAIExperience.test.tsx` | 16 | shared AI explainer is excluded for Tool 074 |
| **Total** | **96** | **11 files, 0 failed** |

## Repository checks

| Check | Command | Result | Log |
| --- | --- | --- | --- |
| TypeScript | `npx tsc --noEmit` | exit 0 | `logs/typecheck-final.log` |
| Scoped ESLint | `npx eslint <9 changed source files> --no-warn-ignored` | exit 0, 0 errors, 0 warnings | `logs/eslint-final.log` |
| Production build | `npm run build` | exit 0, compiled successfully | `logs/build-final.log` |
| Route matrix | `artifacts/tool-074-route-check.ps1` | 5/5 PASS | `artifacts/tool-074-route-check.json` |
| Browser matrix | `node artifacts/tool-074-capture.mjs` | 13 scenarios, 51/51 checks, 0 console errors, 0 health requests | `artifacts/tool-074-browser-matrix.json` |
| Focused tests | 11 files | 96/96 PASS | `logs/focused-final.log` |
| Full repository | `npx vitest run --reporter=dot` | 7,417 passed / 46 failed / 5 skipped (7,468); 0 Tool 074 failures; failures are a subset of the baseline | `logs/regression-rerun.log` |

## Honest limits

- A green build and focused tests do not establish clinical validity, E4 review or production behaviour.
- The full repository is not green; its 46 failures are baseline failures and are reported as **FAIL_BASELINE**, not ignored.
- The browser matrix is Chromium-only. Safari/Firefox remain outside this evidence tier.
- No deployed preview or production observation exists (E5 blocked).
