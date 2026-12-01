# Tool 060 — Focused Test Log

- **Date:** 2026-11-29
- **Runner:** Vitest 4.1.10 (Node + jsdom projects)
- **Repository:** `E:\MrXSteroid-main`
- **Log:** `test-run.log` (this document's raw output)
- **Level:** E3-local; not E4

## 1. Final focused command

```
npx vitest run \
  lib/tools/engines/tool-060-5-alpha-conversion-calculator.test.ts \
  lib/tools/r6/tool-060-5-alpha-conversion-calculator-contract.test.ts \
  lib/tools/r6/tool-060-5-alpha-conversion-calculator-pipeline.test.ts \
  lib/tools/r6/tool-060-i18n.test.ts \
  lib/tools/r6/tool-060-runtime-negative-coverage.test.ts \
  components/tools/tool-060-5-alpha-conversion-calculator.test.tsx \
  components/tools/tool-060-5-alpha-conversion-calculator.genius.test.tsx \
  components/tools/tool-060-5-alpha-conversion-calculator.degraded.test.tsx \
  lib/tools/adapters/tool-056-060-batch.test.ts \
  --reporter=verbose
```

## 2. Final result

| Measure | Result |
|---|---:|
| Test files | **9 passed (9)** |
| Tests | **42 passed (42)** |
| Failures | **0** |
| Duration | 12.42 s |
| Exit code | **0** |

Per-file count:

| File | Tests |
|---|---:|
| engine | 5 |
| contract | 5 |
| pipeline | 4 |
| i18n | 4 |
| runtime-negative | 6 |
| component | 7 |
| GENIUS component | 5 |
| DEGRADED component | 1 |
| 056–060 adapter batch | 5 |
| **Total** | **42** |

## 3. What the 42 tests cover

- Empty, partial, invalid, ready and degraded states.
- Blank initial fields; no 800/80 prefill.
- 800 / 80 → 10.00%; 1000 / 25 → 2.50%.
- Assay declaration changes status, not ratio.
- Strict rejection of missing, extra, NaN, infinite and out-of-range input.
- No conversion estimate, band, threshold, dose, cycle, protocol, confidence,
  reference range or save action.
- Pipeline ordering and determinism.
- Canonical envelope identity and provenance unit `%`.
- 12 boxes and CORE marks `2:c1, 3:c2, 7:c3, 9:c4, 12:c5`.
- DHT-only what-if arithmetic.
- CSV disabled before a result; CSV content markers.
- Manual cross-tool links to 058/065; no automatic transfer.
- EN/AR key parity (103 each), localized states, units and NA reasons.
- Arabic RTL rendering.
- DEGRADED path: mocked pipeline failure never substitutes an estimate.

## 4. Shared regression

Separate run (`shared-test.log`):

```
npx vitest run \
  components/tools/tool-041-060-header-preferences.test.tsx \
  lib/tools/registry.test.ts \
  lib/tools/loaders.r5.test.ts \
  lib/tools/loaders.r6.test.ts
```

| Measure | Result |
|---|---:|
| Test files | **4 passed (4)** |
| Tests | **49 passed (49)** |
| Failures | **0** |
| Duration | 22.60 s |

The shared run includes Tool 060's locale/unit preference case, registry
identity, the R5 loader suite and the R6 loader suite.

## 5. Attempts and disposition

An earlier single invocation of all 13 files (91 tests) ran with file-level
parallelism and reported **90 passed / 1 failed**: `loaders.r5.test.ts` "resolves
bmi to a React component" exceeded its own 5 s timeout while the machine was
also running a production build/server. The failing test was not a 060 test and
had passed in isolation shortly before. A second attempt with
`--no-file-parallelism` exceeded the 120 s harness limit before completion and
is **not counted**.

Disposition: the 060-focused suite and the shared suite were then run separately
and both passed with the counts above. The evidence claims **42/42 + 49/49 in
two runs**, not a single 91/91 run. The transient loader timeout is recorded, not
hidden or reclassified as a product failure.

## 6. Not run / not claimed

- No E4 authorized deployment or production account.
- No full 7,000+ test-suite rerun in this cycle.
- No owner acceptance.
- No D-C4/D-CLIN approval.
- No browser automation dependency added to the repository (Chrome CDP is
  external evidence tooling).

## 7. Verdict

**FOCUSED TESTS PASS (E3-local).** 42/42 focused and 49/49 shared, with the
parallel-loader timeout disclosed above.
