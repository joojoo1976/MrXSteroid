# Tool 070 — Atomic Ledger

- Tool: `mrx.tool.070-oxidative-stress-calculator`
- Baseline: `c8063bceeaf226aca8ea7b59325eb1d5c36d0938`
- Applicable atomic requirements: **60**
- PASS (E3-local): **60**
- PASS_WITH_GAP: **0**
- FAIL: **0**
- Local score: **100.0 / 100**
- E4: **BLOCKED** (owner/specialist evidence not provided)
- E5: **NOT RUN**
- Owner approval: **PENDING**
- Release: **NOT RELEASED**

## Ledger

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| `A01` | Tool identity is `mrx.tool.070-oxidative-stress-calculator` with slug `tool-070-oxidative-stress-calculator`. | **PASS (E3-local)** | registry/schema/tests |
| `A02` | Canonical route resolves under `/smarttools/medical-monitoring/` and localized `/en` and `/ar` routes return 200. | **PASS (E3-local)** | browser; HTTP check |
| `A03` | Catalog order is 860 and category is `medical-monitoring`. | **PASS (E3-local)** | catalog/registry |
| `A04` | Decision is a descriptive self-report record, not an oxidative-stress calculator. | **PASS (E3-local)** | design decision; source |
| `A05` | Exactly six observations are accepted. | **PASS (E3-local)** | schema/contract tests |
| `A06` | Exactly 12 key findings are emitted. | **PASS (E3-local)** | pipeline test |
| `A07` | Six clinical outputs plus reference range, confidence and quality are explicit N/A. | **PASS (E3-local)** | schema/pipeline/UI tests |
| `A08` | 15 legacy claims are retained only as suppressed E0 records. | **PASS (E3-local)** | claims doc; contract test |
| `A09` | One E1 record-definition source is declared; no clinical source pack is claimed. | **PASS (E3-local)** | source contract |
| `A10` | No diagnosis, score, tier, redox, recommendation, warning, supplement or AI scope remains. | **PASS (E3-local)** | design; source scan |
| `B01` | Input schema is strict and requires all six fields. | **PASS (E3-local)** | schema test |
| `B02` | Numeric bounds are 3–12, 0–25, 0–3000 and 0–12. | **PASS (E3-local)** | schema/engine tests |
| `B03` | Boundary values are accepted and just-outside values rejected. | **PASS (E3-local)** | schema/engine tests |
| `B04` | Booleans are real booleans; strings and numbers are rejected. | **PASS (E3-local)** | schema test |
| `B05` | Unknown and retired fields are rejected. | **PASS (E3-local)** | schema/engine tests |
| `B06` | `NaN` and infinities are rejected. | **PASS (E3-local)** | schema/engine tests |
| `B07` | Result schema requires `NOT_AVAILABLE` and the matching reason constants. | **PASS (E3-local)** | schema test |
| `B08` | Reference range and confidence are `null`; quality is `not_assessed`. | **PASS (E3-local)** | schema test |
| `B09` | Record id and `claims_suppressed: 15` are literal. | **PASS (E3-local)** | schema test |
| `B10` | Canonical envelope rejects the wrong tool id and enforces 12 findings. | **PASS (E3-local)** | schema/pipeline tests |
| `C01` | Engine validates input and returns an exact copy of the six observations. | **PASS (E3-local)** | engine test |
| `C02` | Engine has no arithmetic, weights, thresholds or derived clinical branch. | **PASS (E3-local)** | source review; engine test |
| `C03` | Pipeline order is input guard → engine → observation guard → descriptive guard → envelope guard. | **PASS (E3-local)** | pipeline source/test |
| `C04` | Malformed, out-of-range, `NaN` and schema-drift input return `ok:false`. | **PASS (E3-local)** | pipeline test |
| `C05` | A mismatched clinical object cannot pass the descriptive schema. | **PASS (E3-local)** | schema tests |
| `C06` | Canonical output carries 12 findings and the registry SEO links (069 prev, 071 next). | **PASS (E3-local)** | pipeline test |
| `C07` | CSV emits 19 rows with observations and explicit N/A outputs. | **PASS (E3-local)** | contract test; sample CSV |
| `C08` | `calculateOxidativeStress`, `runOxidativeStress` and the calculator names are wired to the same path. | **PASS (E3-local)** | engine/pipeline tests |
| `D01` | EMPTY shows no result and no defaults. | **PASS (E3-local)** | UI test; browser |
| `D02` | PARTIAL persists answered fields and hides the result. | **PASS (E3-local)** | UI test; browser |
| `D03` | INVALID shows a field-level localized error and no result. | **PASS (E3-local)** | UI test; browser |
| `D04` | FULL requires all six valid fields and a validated output. | **PASS (E3-local)** | UI test; component |
| `D05` | DEGRADED is explicit and never fabricates values. | **PASS (E3-local)** | state mapping test |
| `D06` | All six observations render exactly as entered. | **PASS (E3-local)** | UI test; browser |
| `D07` | Score, tier, redox, clinical, recommendations, warnings, range and confidence render unavailable. | **PASS (E3-local)** | UI test; browser |
| `D08` | Seven reason bullets explain the missing models. | **PASS (E3-local)** | UI source; browser DOM |
| `D09` | Local CSV export is disabled until FULL and emits 19 rows. | **PASS (E3-local)** | UI test; browser download |
| `D10` | No field has a default; smoking and diet start unanswered. | **PASS (E3-local)** | contract/UI tests |
| `E01` | EN dictionary contains 134 keys. | **PASS (E3-local)** | i18n test/doc |
| `E02` | AR dictionary contains the same 134 keys. | **PASS (E3-local)** | i18n test/doc |
| `E03` | EN renders the English title with `dir=ltr`. | **PASS (E3-local)** | browser matrix |
| `E04` | AR renders the Arabic title with `dir=rtl`. | **PASS (E3-local)** | browser matrix |
| `E05` | Numeric inputs have labels, help text and `aria-invalid`. | **PASS (E3-local)** | UI source/test; browser |
| `E06` | Tri-state groups use fieldset/legend and `aria-pressed`. | **PASS (E3-local)** | UI test/source |
| `F01` | Tool does not write `localStorage`. | **PASS (E3-local)** | source scan |
| `F02` | Tool does not write `sessionStorage`. | **PASS (E3-local)** | source scan |
| `F03` | No auto-save, draft persistence, restore or history exists. | **PASS (E3-local)** | source scan; design |
| `F04` | No AI panel or explainer renders for 070. | **PASS (E3-local)** | AI suppression test; browser |
| `F05` | No observation value is sent to an API; no health provider request exists. | **PASS (E3-local)** | browser network audit |
| `F06` | No Bio-Dashboard or snapshot path exists. | **PASS (E3-local)** | source scan |
| `F07` | No cloud sync or transfer exists. | **PASS (E3-local)** | source scan |
| `F08` | No observation data reaches an external origin. | **PASS (E3-local)** | browser network audit |
| `G01` | 76 focused tests pass across 9 files. | **PASS (E3-local)** | `logs/tool-070-test-output.txt` |
| `G02` | 839 regression tests pass across 105 files (056–070). | **PASS (E3-local)** | `logs/tool-070-regression-056-070.txt` |
| `G03` | `tsc --noEmit` exits 0 with no diagnostics. | **PASS (E3-local)** | `logs/tool-070-typecheck.txt` |
| `G04` | Scoped ESLint exits 0 with 0 errors. | **PASS (E3-local)** | `logs/tool-070-lint.txt` |
| `G05` | Production build exits 0 and generates 505/505 pages. | **PASS (E3-local)** | `logs/tool-070-build.log` |
| `G06` | Tool route returns HTTP 200 in EN and AR. | **PASS (E3-local)** | HTTP check; browser |
| `G07` | 16 browser scenarios and 58 checks pass with 0 console errors. | **PASS (E3-local)** | `artifacts/tool-070-browser-matrix.json` |
| `G08` | Source and evidence commits have the correct parent, tree and remote state. | **PASS (E3-local)** | final verification |

## Counts by family

| Family | Rows |
| --- | ---: |
| A | 10 |
| B | 10 |
| C | 8 |
| D | 10 |
| E | 6 |
| F | 8 |
| G | 8 |

## Exclusions

- No row claims clinical efficacy, safety, redox validity or a validated oxidative-stress model.
- E4 and E5 are not counted as PASS.
- The 15 suppressed claims are E0 and are outside the numerator.
- Owner approval and release are outside this ledger.
