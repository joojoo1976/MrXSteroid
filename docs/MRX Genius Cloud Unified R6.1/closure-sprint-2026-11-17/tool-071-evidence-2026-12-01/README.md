# Tool 071 — Antioxidant Manager — R6.1 Evidence Package

- **Tool:** `mrx.tool.071-antioxidant-manager`
- **Branch:** `feat/tool-071-antioxidant-manager`
- **Source commit:** `a8110362263bfcc006bad34924a80c9124616034`
- **Source tree:** `e041465a726bdd8a1aaceacc66f5dd808f2086f6`
- **Parent:** `358922c249a2601b3c1e216559d764b6e5456fba` (accepted `main` after 056–070 integration)
- **Evidence date:** 2026-12-01
- **Evidence directory:** `docs/MRX Genius Cloud Unified R6.1/closure-sprint-2026-11-17/tool-071-evidence-2026-12-01/`

## Verdict

| Gate | Result |
| --- | --- |
| R6.1 atomic requirements | **60 / 60 PASS at E3-local** |
| Weighted atomic score | **100.0** |
| Atomics with gap | 0 |
| Blocked atomics | 0 |
| E4 runtime/deployment | **BLOCKED** |
| E5 independent validation | **NOT RUN** |
| Specialist / owner sign-off | **PENDING OWNER** |
| Release state | **NOT RELEASED** |

The tool is a descriptive, local self-report observation record. It validates five inputs — daily fruit and vegetable servings plus four yes/no antioxidant-intake entries — echoes them exactly, and returns every clinical output as `NOT_AVAILABLE` with an explicit reason. It does **not** calculate an antioxidant-defense score, tier or nutrient status, and does not issue a recommendation, warning, diagnosis, reference range, confidence or supplement decision.

## What changed

- Removed the unsupported 15-point baseline, servings bands, supplement credits, lifestyle penalty, 40/75 tiers, recommendations, confidence and reference range.
- Added a strict five-field observation contract, a pure echo engine, a guarded pipeline, a strict output schema, a 12-box GENIUS-12 renderer, EN/AR copy and a local 17-row CSV export.
- Suppressed 15 E0 claims. The only evidence input is one E1 record-definition source; no approved antioxidant or nutrient-status model source pack exists.
- Preserved the legacy `/smarttools/tool-071-antioxidant-manager` redirect and the canonical dynamic route.

## Package contents

| Path | Purpose |
| --- | --- |
| `README.md` | Package index and verdict |
| `tool-071-r0-baseline.md` + `tool-071-r0-hashes.json` | Original seven-file baseline |
| `tool-071-source-change-manifest.md` + `tool-071-source-hashes.json` | All 20 source changes and hashes |
| `tool-071-design-decision.md` | Why the clinical model was removed |
| `tool-071-claims-suppression.md` + `tool-071-claims-suppression.json` | 15 suppressed E0 claims |
| `tool-071-contract-engine-pipeline.md` | Schema, validation and canonical output |
| `tool-071-ui-states-accessibility.md` | Five UI states, accessibility and GENIUS-12 |
| `tool-071-i18n-parity.md` + `artifacts/tool-071-i18n-parity.json` | EN/AR key parity and RTL behavior |
| `tool-071-test-matrix.md` | 93 focused tests, 895 regression tests, typecheck and lint |
| `tool-071-build-verification.md` | Production build and route |
| `tool-071-browser-verification.md` | 16-scenario / 57-check browser matrix |
| `tool-071-atomic-ledger.md` | 60-row atomic ledger |
| `tool-071-release-gates.md` | E0–E5 and owner/release gates |
| `tool-071-final-verification.md` | Git, scope and integrity checks |
| `tool-071-evidence-manifest.md` | Evidence inventory |
| `logs/` | Test, typecheck, lint, build, regression, server, Chrome and browser logs |
| `artifacts/` | Browser matrix, capture script, sample CSV, i18n parity, regression file list and R0 source copies |
| `screenshots/` | 6 EN/AR desktop and 390px mobile PNGs |
| `SHA256SUMS` + `VERIFY-LOG.txt` | Hash manifest and verification transcript |

## Reproduction

- Focused tests: `npx vitest run lib/tools/schemas/tool-071-antioxidant-manager.test.ts lib/tools/engines/tool-071-antioxidant-manager.test.ts lib/tools/r6/tool-071-antioxidant-manager-contract.test.ts lib/tools/r6/tool-071-antioxidant-manager-pipeline.test.ts lib/tools/r6/tool-071-i18n.test.ts components/tools/tool-071-antioxidant-manager.test.tsx lib/tools/adapters/tool-071-075-batch.test.ts components/smarttools/SmartToolsAIExperience.test.tsx components/tools/tool-061-080-header-preferences.test.tsx lib/tools/r6/manifest.test.ts`
- Typecheck: `npx tsc --noEmit`
- Lint: `npx eslint --no-warn-ignored` over the 20 scoped source files
- Build: `npm run build`
- Browser: `node artifacts/tool-071-capture.mjs <pack-root>` against `next start -p 3107` with Chrome CDP `9223`

## Honesty boundaries

- Evidence level is E3-local only. No E4 runtime/deployment evidence and no E5 independent validation were performed.
- Form bounds are data-entry limits, not clinical targets or normal ranges.
- The five values are user-supplied observations. They are not measurements, a nutrient assessment or a treatment plan.
- A complete record is not a clinical result. The UI and CSV say so explicitly.
- Owner approval and release are separate gates. This package does not release the tool.
