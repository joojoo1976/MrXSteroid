# Tool 076 — Final Test Matrix

**Command:** `npx vitest run tool-076`  
**Result:** **9 files / 47 tests PASS**, exit 0  
**Log:** `logs/focused-tool076-tests.log`

| # | File | Tests | Covers |
|---|---|---:|---|
| 1 | `lib/tools/schemas/tool-076-blood-viscosity-calculator.test.ts` | 6 | strict input/result/canonical schemas, bounds, invalid dates, unknown keys, no score/cP/range/confidence |
| 2 | `lib/tools/engines/tool-076-blood-viscosity-calculator.test.ts` | 5 | deterministic echo, record id, COMPLETE/PARTIAL provenance, all interpretations NOT_AVAILABLE |
| 3 | `lib/tools/r6/tool-076-blood-viscosity-calculator-contract.test.ts` | 6 | five states, EN/AR numerals, CSV rows, cross-tool links, no clinical claims |
| 4 | `lib/tools/r6/tool-076-blood-viscosity-calculator-pipeline.test.ts` | 5 | guarded pipeline, exact envelope, rejection paths, no raw passthrough |
| 5 | `lib/tools/r6/tool-076-blood-viscosity-calculator-p03.test.ts` | 1 | **P-03:** malformed engine result blocked by result schema before envelope |
| 6 | `lib/tools/r6/tool-076-blood-viscosity-calculator-privacy.test.ts` | 6 | no storage, DB, AI context, network, 1970 timestamp, z.any, History/Rating |
| 7 | `lib/tools/r6/tool-076-blood-viscosity-calculator-i18n.test.ts` | 6 | 127/127 EN/AR parity, key coverage, no placeholder/contamination |
| 8 | `components/tools/tool-076-blood-viscosity-calculator.dom.test.tsx` | 7 | EMPTY/PARTIAL/INVALID/FULL/DEGRADED, 12 fields, 12 GENIUS boxes, CORE-5, CSV on click only, AR RTL |
| 9 | `lib/tools/adapters/tool-076-080-batch.test.ts` | 5 | stable slug/route/component, guarded adapter, no legacy calculator |

## Related regressions

**Command:** `npx vitest run <8 registry/manifest/loader/catalog files>`  
**Result:** **8 files / 55 tests PASS**, exit 0  
**Log:** `logs/related-regressions.log`

Included: `registry.test.ts` (23), `r6/manifest.test.ts` (7), `r6/phase2-manifest.test.ts` (4), `loaders.r5.test.ts` (3), `loaders.r6.test.ts` (3), `tests/unit/smartToolsCatalog.test.ts` (8), `tests/unit/legacyRoutes.test.ts` (3), `ai-registry.test.ts` (4).

## Full repository suite — honest out-of-scope record

**Command:** `npx vitest run`  
**Result:** **797 passed files / 26 failed files; 7,500 passed tests / 48 failed tests / 5 skipped**, exit 1.  
**Tool 076 failures:** **0**.  
**Log:** `logs/full-suite.log`

The full repository is **not green** and is not represented as green. The failures are pre-existing/out-of-scope files (checkout decomposition, Order producer contract, schema hygiene for Tool 056, Tool 016/022/027/031/034 i18n evidence, Tool 039 evidence, various legacy DOM tests and the shared page accessibility harness). No failing test targets Tool 076.

## Static and build checks

| Check | Result |
|---|---|
| `npx tsc --noEmit` | exit 0, no diagnostics |
| `npx eslint <8 production sources>` | exit 0, no output |
| `npx eslint <16 Tool 076 source/test files>` | 0 errors, 9 ignore-pattern warnings on test files |
| `npm run build` | exit 0; compiled successfully; 505/505 static pages |
| canonical EN / AR routes | 200 / 200 |
| legacy route | 308 to canonical |
| unknown control | 404 |
