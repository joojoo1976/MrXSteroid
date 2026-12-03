# Batch 37 Discovery — Focused Test Matrix

**Baseline:** `dcc58096ce64c4315efcd080d23e76012bfa4d95`
**Command:** `npx vitest run tool-077 tool-078 tool-079 tool-076-080-batch --reporter=verbose`
**Result:** **4 files / 11 tests PASS**
**Log:** `artifacts/logs/r0-focused-tests.log`

| # | File | Tool | Tests | Result | What it covers |
| ---: | --- | --- | ---: | --- | --- |
| 1 | `lib/tools/engines/tool-077-nitric-oxide-optimizer.test.ts` | 077 | 2 | PASS | Optimized path and mouthwash/low-intake path |
| 2 | `lib/tools/engines/tool-078-endothelial-health-manager.test.ts` | 078 | 2 | PASS | Resilient path and combined-stress path |
| 3 | `lib/tools/engines/tool-079-fat-metabolism-calculator.test.ts` | 079 | 2 | PASS | Zone-2 steady state and high-HR glycolytic shift |
| 4 | `lib/tools/adapters/tool-076-080-batch.test.ts` | 076–080 | 5 | PASS | Envelope identity; 076 descriptive record; 077/078/079 registry wrapping |
| | **Total** | | **11** | **PASS** | |

## Coverage gaps (not failures)

| Area | Covered? | Note |
| --- | --- | --- |
| Strict input rejection / unexpected keys | **No** | Schemas are not `.strict()`; no strict-contract tests |
| Boundary matrix (min−1/min/max/max+1/NaN/Infinity) | **No** | Bounds exist; no independent boundary cases |
| Result-envelope full validation | **No** | `keyFindings`/`provenance`/`seoLinks` use `z.any()` |
| Five UI states | **No** | No DOM/UI tests for 077–079 |
| EN/AR parity and RTL | **No** | i18n JSONs exist; no locale matrix test |
| Privacy / no external requests | **No** | No network audit for these tools |
| Persistence / auto-draft / Bio-Dashboard | **No** | Paths exist in UI/adapter; untested |
| AI consent / typed findings / provider failure | **No** | No AI tests at all |
| Canonical and legacy routes | **No** | No route tests for 077–079 |
| Formula golden cases with source/population | **No** | Two numeric assertions each; no sourced golden case |

## Interpretation

These are **legacy baseline tests**, not acceptance evidence. Passing them does not validate the formulas, the scores, the bands, the reference ranges or the clinical claims. They do not open any batch gate and do not change any status.
