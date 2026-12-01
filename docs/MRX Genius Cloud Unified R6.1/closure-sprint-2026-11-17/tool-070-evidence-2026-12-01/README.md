# Tool 070 — Oxidative Stress Calculator — R6.1 Evidence Package

- **Tool:** `mrx.tool.070-oxidative-stress-calculator`
- **Branch:** `feat/tool-070-oxidative-stress-calculator`
- **Source commit:** `d249641c8668798f8628fc4f6861a268965da605`
- **Source tree:** `3ce783f691d4e9751bb7c6ff8e4e99ae54a4e12c`
- **Parent:** `c8063bceeaf226aca8ea7b59325eb1d5c36d0938` (main after 056–069 integration)
- **Evidence date:** 2026-12-01
- **Evidence directory:** `docs/MRX Genius Cloud Unified R6.1/closure-sprint-2026-11-17/tool-070-evidence-2026-12-01/`

## Verdict

| Gate | Result |
| --- | --- |
| R6.1 atomic requirements | **60 / 60 PASS at E3-local** |
| Weighted atomic score | **100.0** |
| Atomics with gap | 0 |
| Blocked atomics | 0 |
| E4 independent clinical validation | **BLOCKED** |
| E5 clinical validation | **NOT RUN** |
| Specialist / owner sign-off | **PENDING OWNER** |
| Release state | **NOT RELEASED** |
| Tool 066 ref | `f47188ea8b3e885abda6a07f42967ae3d8fb5e98` — unchanged |
| Tool 067 ref | `fac04ca5a8dd6663c7bce8fce07e65e8d568cb40` — unchanged |

The tool is a descriptive, local self-report observation record. It validates six inputs, echoes them exactly and returns every clinical output as `NOT_AVAILABLE` with an explicit reason. It does **not** calculate an oxidative-stress score, burden tier or redox balance, and does not issue a recommendation, warning, diagnosis, reference range, confidence or supplement decision.

## What changed

- Removed the unsupported legacy score, tier, redox, recommendation, warning, confidence, reference-range and dashboard/AI/cloud paths.
- Added a strict six-field observation contract, a pure echo engine, a guarded pipeline, a strict output schema, a 12-box GENIUS-12 renderer, EN/AR copy and a local 19-row CSV export.
- Suppressed 15 E0 claims. The only evidence input is one E1 record-definition source; no clinical model source pack exists.

## Package contents

| Path | Purpose |
| --- | --- |
| `README.md` | Package index and verdict |
| `tool-070-r0-baseline.md` + `tool-070-r0-hashes.json` | Original six-file baseline |
| `tool-070-source-change-manifest.md` + `tool-070-source-hashes.json` | All 21 source changes and hashes |
| `tool-070-design-decision.md` | Why the clinical model was removed |
| `tool-070-claims-suppression.md` + `tool-070-claims-suppression.json` | 15 suppressed E0 claims |
| `tool-070-contract-engine-pipeline.md` | Schema, validation and canonical output |
| `tool-070-ui-states-accessibility.md` | Five UI states, accessibility and GENIUS-12 |
| `tool-070-i18n-parity.md` | EN/AR key parity and RTL behavior |
| `tool-070-test-matrix.md` | 76 focused tests, 839 regression tests, typecheck and lint |
| `tool-070-build-verification.md` | Production build and route |
| `tool-070-browser-verification.md` | 16-scenario / 58-check browser matrix |
| `tool-070-atomic-ledger.md` | 60-row atomic ledger |
| `tool-070-release-gates.md` | E0–E5 and owner/release gates |
| `tool-070-final-verification.md` | Git, scope and integrity checks |
| `tool-070-evidence-manifest.md` | Evidence inventory |
| `logs/` | Test, typecheck, lint, build and regression logs |
| `artifacts/` | Browser matrix JSON, sample CSV, capture script and R0 source copies |
| `screenshots/` | 6 EN/AR desktop and 390px mobile PNGs |
| `SHA256SUMS` + `VERIFY-LOG.txt` | Hash manifest and verification transcript |

## Reproduction

- Tests: `npx vitest run lib/tools/engines/tool-070-oxidative-stress-calculator.test.ts lib/tools/schemas/tool-070-oxidative-stress-calculator.test.ts lib/tools/r6/tool-070-oxidative-stress-calculator-contract.test.ts lib/tools/r6/tool-070-oxidative-stress-calculator-pipeline.test.ts lib/tools/r6/tool-070-i18n.test.ts components/tools/tool-070-oxidative-stress-calculator.test.tsx lib/tools/adapters/tool-066-070-batch.test.ts components/smarttools/SmartToolsAIExperience.test.tsx lib/tools/r6/manifest.test.ts`
- Typecheck: `npx tsc --noEmit`
- Lint: `npx eslint --no-warn-ignored` over the 21 scoped source files
- Build: `npm run build`
- Browser: `node artifacts/tool-070-capture.mjs <pack-root>` against `next start -p 3105` with Chrome CDP `9223`

## Honesty boundaries

- Evidence level is E3-local only. No E4 independent clinical review and no E5 clinical validation were performed.
- Form bounds are data-entry limits, not clinical targets or normal ranges.
- The six values are user-supplied observations. They are not measurements, a health assessment or a treatment plan.
- A complete record is not a clinical result. The UI and CSV say so explicitly.
- Owner approval and release are separate gates. This package does not release the tool.
