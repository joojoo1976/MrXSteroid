# Tool 069 — Atomic Ledger

- Applicable atomic requirements: **60**
- PASS at E3 or above: **60**
- PASS_WITH_GAP: **0**
- BLOCKED: **0**
- N/A: **0**
- Formula: `100 × PASS(E3+) / Applicable = 100 × 60 / 60 = 100.0`

Every row is verified locally (E3-local). E4 independent clinical validation and E5 clinical validation are separate gates and are **not** counted as PASS.

| ID | Atomic requirement | Result | Evidence |
| --- | --- | --- | --- |
| `A01` | Strict input schema exists and rejects unknown/retired fields | **PASS (E3-local)** | `tool-069-contract-engine-pipeline.md`; schema tests |
| `A02` | Water is decimal, required and bounded 0.5–6 L | **PASS (E3-local)** | schema + contract tests |
| `A03` | Fiber is decimal, required and bounded 5–60 g | **PASS (E3-local)** | schema + contract tests |
| `A04` | Cruciferous servings are integer and bounded 0–21 | **PASS (E3-local)** | schema + contract tests |
| `A05` | Alcohol drinks are integer and bounded 0–50 | **PASS (E3-local)** | schema + contract tests |
| `A06` | Both boolean observations are required yes/no values | **PASS (E3-local)** | schema + component tests |
| `A07` | Retired score/tier/burden/recommendation inputs are not accepted | **PASS (E3-local)** | strict schema; contract tests |
| `A08` | Canonical output schema is strict and complete | **PASS (E3-local)** | schema tests; pipeline tests |
| `A09` | Record identity is `detoxification-observation-record-v1` | **PASS (E3-local)** | schema + pipeline tests |
| `A10` | Six clinical outputs are literal `NOT_AVAILABLE` with reasons | **PASS (E3-local)** | pipeline tests; browser matrix |
| `B01` | Engine echoes the six observations exactly | **PASS (E3-local)** | engine tests; component test |
| `B02` | Engine performs no scoring, weighting or threshold arithmetic | **PASS (E3-local)** | engine source; engine tests |
| `B03` | Engine returns an independent copy, not a shared reference | **PASS (E3-local)** | engine tests |
| `B04` | Pipeline rejects malformed input before the engine | **PASS (E3-local)** | pipeline tests |
| `B05` | Pipeline rejects a malformed observation result | **PASS (E3-local)** | pipeline guard tests |
| `B06` | Pipeline rejects any descriptive output that leaks a clinical value | **PASS (E3-local)** | descriptive guard tests |
| `B07` | Pipeline rejects a malformed canonical envelope | **PASS (E3-local)** | envelope guard tests |
| `B08` | Pipeline rejects a malformed output payload | **PASS (E3-local)** | output guard tests |
| `B09` | Canonical output contains exactly 12 key findings | **PASS (E3-local)** | pipeline tests; browser DOM |
| `B10` | CSV export contains exactly 19 data rows and no header | **PASS (E3-local)** | contract tests; sample CSV |
| `C01` | All 15 legacy claims are recorded as suppressed | **PASS (E3-local)** | `tool-069-claims-suppression.md/.json` |
| `C02` | Every suppressed claim is labelled E0 | **PASS (E3-local)** | claims JSON |
| `C03` | The only evidence input is one E1 self-report source | **PASS (E3-local)** | contract source registry |
| `C04` | Seven capability dimensions are declared honestly | **PASS (E3-local)** | contract capability constants |
| `C05` | Cross-tool links to 068 and 070 are manual-only | **PASS (E3-local)** | contract cross-link registry |
| `C06` | No approved hepatic model is claimed | **PASS (E3-local)** | design decision; claims JSON |
| `C07` | Reference range and confidence are null | **PASS (E3-local)** | pipeline tests; browser attributes |
| `C08` | Canonical output reports `claims_suppressed: 15` | **PASS (E3-local)** | pipeline + schema tests |
| `D01` | EMPTY shows no result and 0/6 | **PASS (E3-local)** | component test; screenshot |
| `D02` | PARTIAL shows progress and no result | **PASS (E3-local)** | component test; screenshot |
| `D03` | INVALID shows a field error and no result | **PASS (E3-local)** | component test; screenshot |
| `D04` | FULL shows six observations and six N/A outputs | **PASS (E3-local)** | component test; screenshot |
| `D05` | DEGRADED is explicit and never fabricated | **PASS (E3-local)** | state mapping test; UI mapping |
| `D06` | Recorded observations render all six values exactly | **PASS (E3-local)** | component test; browser matrix |
| `D07` | Six clinical outputs, range, confidence and quality render unavailable | **PASS (E3-local)** | component test; browser attributes |
| `D08` | Seven reason bullets explain the missing models | **PASS (E3-local)** | component test; screenshots |
| `D09` | Local CSV export is disabled until FULL | **PASS (E3-local)** | component test; contract test |
| `D10` | No field has a default value | **PASS (E3-local)** | EMPTY test; browser matrix |
| `E01` | EN dictionary contains 136 keys | **PASS (E3-local)** | i18n parity doc; dictionary |
| `E02` | AR dictionary contains the same 136 keys | **PASS (E3-local)** | i18n parity doc; dictionary |
| `E03` | EN renders English title with `dir=ltr` | **PASS (E3-local)** | browser matrix; screenshots |
| `E04` | AR renders Arabic title with `dir=rtl` | **PASS (E3-local)** | browser matrix; screenshots |
| `E05` | Inputs have labels, descriptions and `aria-invalid` | **PASS (E3-local)** | component source; UI doc |
| `E06` | Tri-state groups expose `aria-pressed` | **PASS (E3-local)** | component source; UI doc |
| `F01` | Tool does not write `localStorage` | **PASS (E3-local)** | component test; source scan |
| `F02` | Tool does not write `sessionStorage` | **PASS (E3-local)** | component test; source scan |
| `F03` | No auto-save, draft persistence or history | **PASS (E3-local)** | UI doc; source scan |
| `F04` | No AI panel or AI analysis for 069 | **PASS (E3-local)** | AI suppression test |
| `F05` | No health-value API request | **PASS (E3-local)** | browser matrix: 0 in 20 scenarios |
| `F06` | No Bio-Dashboard or snapshot path | **PASS (E3-local)** | UI doc; source scan |
| `F07` | No cloud sync or transfer | **PASS (E3-local)** | UI doc; browser matrix |
| `F08` | No observation values sent to analytics or external services | **PASS (E3-local)** | browser matrix; external URL inspection |
| `G01` | 42 focused 069 tests pass | **PASS (E3-local)** | `logs/tool-069-test-output.txt` |
| `G02` | 21 shared/cross-tool tests pass | **PASS (E3-local)** | `logs/tool-069-test-output.txt` |
| `G03` | `tsc --noEmit` exits 0 | **PASS (E3-local)** | `logs/tool-069-typecheck.txt` |
| `G04` | Scoped ESLint exits 0 | **PASS (E3-local)** | `logs/tool-069-lint.txt` |
| `G05` | Production build exits 0 | **PASS (E3-local)** | `logs/tool-069-build.log` |
| `G06` | Tool route returns HTTP 200 in EN and AR | **PASS (E3-local)** | build log; browser matrix |
| `G07` | 20 browser scenarios pass with 0 failures | **PASS (E3-local)** | `artifacts/tool-069-browser-matrix.json` |
| `G08` | Source commit has the correct parent and tree | **PASS (E3-local)** | `a974054...`; final verification |

## Exclusions

- No atomic row claims clinical efficacy, safety or validated hepatic function.
- No atomic row claims E4 or E5.
- The 15 suppressed claims remain E0 and are not in the numerator.
- Owner approval and release are outside the atomic ledger.
