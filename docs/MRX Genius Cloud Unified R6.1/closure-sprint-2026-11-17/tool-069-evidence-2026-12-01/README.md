# Tool 069 — Detoxification Optimizer — R6.1 Evidence Package

- **Tool:** `mrx.tool.069-detoxification-optimizer`
- **Branch:** `feat/tool-069-detoxification-optimizer`
- **Source commit:** `a974054786af5b21954fb68a0a72fbf994c07370`
- **Source tree:** `d21d37b1a435d7af7f2b98a424b17a9bd476a53b`
- **Parent:** `89e0fcc8a34153e32defa563a8879411710dab34` (Tool 068 evidence tip)
- **Evidence date:** 2026-12-01
- **Evidence directory:** `docs/MRX Genius Cloud Unified R6.1/closure-sprint-2026-11-17/tool-069-evidence-2026-12-01/`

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

The tool is a descriptive, deterministic self-report observation record. It validates six inputs, echoes them exactly, and returns every clinical output as `NOT_AVAILABLE` with an explicit reason. It does **not** calculate a detox score, tier, burden, recommendation, warning, diagnosis, reference range or confidence.

## What changed

- Removed the unsupported 20-point baseline, hydration/fiber/cruciferous/NAC weights, 0–100 range, 45/75 tiers, alcohol penalties, zero-alcohol mandate, confidence 0.8/0.7 and Bio-Dashboard/AI/cloud paths.
- Added a strict six-field observation contract, a guarded engine that only echoes input, a strict output schema, a 12-box GENIUS-12 renderer, EN/AR copy and local CSV export.
- Suppressed 15 E0 claims. The only evidence input is one E1 self-report source; no hepatic model source pack exists.

## Package contents

| Path | Purpose |
| --- | --- |
| `README.md` | Package index and verdict |
| `tool-069-r0-baseline.md` + `tool-069-r0-hashes.json` | Original six-file baseline |
| `tool-069-source-change-manifest.md` + `tool-069-source-hashes.json` | All 19 source changes and hashes |
| `tool-069-design-decision.md` | Why the score model was removed |
| `tool-069-claims-suppression.md` + `tool-069-claims-suppression.json` | 15 suppressed E0 claims |
| `tool-069-contract-engine-pipeline.md` | Schema, validation and canonical output |
| `tool-069-ui-states-accessibility.md` | Five UI states, accessibility and GENIUS-12 |
| `tool-069-i18n-parity.md` | EN/AR key parity and RTL behavior |
| `tool-069-test-matrix.md` | 63 tests, typecheck and lint |
| `tool-069-build-verification.md` | Production build and route |
| `tool-069-browser-verification.md` | 20-scenario browser matrix |
| `tool-069-atomic-ledger.md` | 60-row atomic ledger |
| `tool-069-release-gates.md` | E0–E5 and owner/release gates |
| `tool-069-final-verification.md` | Git, scope and integrity checks |
| `tool-069-evidence-manifest.md` | Evidence inventory and hashes |
| `logs/` | Test, typecheck, lint, build and browser logs |
| `artifacts/` | Browser matrix JSON, sample CSV, capture script |
| `screenshots/` | 20 EN/AR desktop/mobile/route PNGs |
| `SHA256SUMS` + `VERIFY-LOG.txt` | Hash manifest and verification transcript |

## Reproduction

- Tests: `npx vitest run lib/tools/engines/tool-069-detoxification-optimizer.test.ts lib/tools/schemas/tool-069-detoxification-optimizer.test.ts lib/tools/r6/tool-069-detoxification-optimizer-contract.test.ts lib/tools/r6/tool-069-detoxification-optimizer-pipeline.test.ts components/tools/tool-069-detoxification-optimizer.test.tsx lib/tools/r6/manifest.test.ts components/smarttools/SmartToolsAIExperience.test.tsx lib/tools/adapters/tool-066-070-batch.test.ts`
- Typecheck: `npx tsc --noEmit`
- Lint: `npx eslint` over the scoped 069 files
- Build: `npx next build`
- Browser: `node artifacts/tool-069-capture.mjs` against `next start -p 3104` and Chrome CDP `9223`

## Honesty boundaries

- Evidence level is E3-local only. No E4 independent clinical review and no E5 clinical validation were performed.
- Form bounds are data-entry limits, not clinical targets or normal ranges.
- The six recorded values are observations supplied by the user. They are not measurements, a health assessment or a treatment plan.
- Owner approval and release are separate gates. This package does not release the tool.
