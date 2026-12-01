# Tool 071 — Atomic Ledger

**Formula:** `100 × PASS(E3+) / Applicable Atomic Requirements`

- Applicable requirements: **60**
- `PASS(E3+)`: **60**
- `PASS_WITH_GAP`: **0**
- `PENDING`: **0**
- `BLOCKED`: **0**
- Strict score: **60/60 = 100% (E3-local)**

E4, E5 and owner acceptance are excluded from this denominator and are reported in `tool-071-release-gates.md`.

| ID | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| A01 | Tool identity is `mrx.tool.071-antioxidant-manager` in registry, schema, adapter and catalog. | PASS | registry identity; schema/adapter tests; catalog entry |
| A02 | Canonical route `/smarttools/medical-monitoring/tool-071-antioxidant-manager` is served; the legacy route redirects. | PASS | `next build` route; EN/AR HTTP 200; browser matrix |
| A03 | Catalog order is 870 between Tools 070 and 072. | PASS | `smartToolsCatalog7.ts`; route render |
| A04 | The tool is a descriptive self-report record, not an antioxidant scoring model. | PASS | `tool-071-design-decision.md`; source review |
| A05 | Exactly five observations are captured: daily fruit/vegetable servings and four yes/no entries. | PASS | schema test; engine test; browser FULL |
| A06 | Exactly ten key findings are emitted: five observations and five N/A panels. | PASS | pipeline test `emits exactly 10 findings` |
| A07 | Score, tier, recommendations, warnings and clinical assessment are `NOT_AVAILABLE`; reference range and confidence are `null`; data quality is `not_assessed`. | PASS | schema tests; pipeline test; browser clinical N/A |
| A08 | Fifteen legacy clinical/scoring claims are recorded as E0 and suppressed. | PASS | `TOOL_071_CLAIMS`; claims-suppression JSON |
| A09 | One E1 record-definition source is exposed, with no approved clinical model or source pack. | PASS | contract source test; capability text |
| A10 | No diagnosis, score, tier, nutrient inference, recommendation, warning, supplement advice or AI is produced. | PASS | source review; browser no-AI and N/A checks |
| B01 | All five observations are required; no defaults are supplied. | PASS | contract test `starts EMPTY with no defaults` |
| B02 | The servings field is bounded to 0–15 with two-decimal precision. | PASS | schema test; contract parse tests |
| B03 | Boundary values 0 and 15 are accepted; negative and above-15 values are rejected without clamping. | PASS | schema bounds test; contract out-of-range test |
| B04 | Each yes/no entry accepts only a boolean and rejects strings, numbers or null. | PASS | schema booleans test |
| B05 | Unknown, retired or clinical fields are rejected by the strict schema. | PASS | schema strict test; pipeline schema-drift test |
| B06 | NaN and positive/negative infinity are rejected. | PASS | schema non-finite test |
| B07 | The descriptive result schema requires all N/A literals and their matching reasons. | PASS | schema descriptive-result tests |
| B08 | The result cannot carry a numeric score, tier, recommendation, warning, reference range, confidence or assessed quality. | PASS | schema rejection tests; pipeline guard |
| B09 | The record id and the suppressed-claim count are fixed literals. | PASS | schema tests; CSV sample |
| B10 | The canonical envelope is strict and rejects the wrong tool identity or finding shape. | PASS | schema envelope test; pipeline guard |
| C01 | The engine returns an exact copy of the five observations plus the record id. | PASS | engine test |
| C02 | The engine contains no arithmetic, scoring branch, threshold or clinical derivation. | PASS | engine source review |
| C03 | The pipeline runs strict input → validated input → engine → observation guard → descriptive guard → envelope guard. | PASS | pipeline source; pipeline tests |
| C04 | Invalid input returns `ok: false` and never reaches the envelope. | PASS | pipeline invalid-input test |
| C05 | A descriptive result that supplies a clinical value cannot pass the result schema. | PASS | schema rejection test; pipeline descriptive guard |
| C06 | The canonical output has exactly ten findings and SEO links to Tools 070 and 072. | PASS | pipeline tests |
| C07 | The CSV builder emits 17 rows: five observations, record id, five N/A outputs, reference, confidence, quality and claims count. | PASS | contract CSV test; downloaded sample |
| C08 | `manageAntioxidants` and `runAntioxidantManager` remain wired to the guarded paths. | PASS | engine/pipeline alias tests |
| D01 | `EMPTY` renders no result and disables export. | PASS | UI test; browser scenario 1 |
| D02 | `PARTIAL` stays hidden and reports the completed-entry count until all five are answered. | PASS | UI test; browser scenario 2 |
| D03 | `INVALID` shows a localized error, sets `aria-invalid` and no result. | PASS | UI test; browser scenarios 3–4 |
| D04 | `FULL` echoes all five values exactly and does not alter them. | PASS | UI test; browser scenario 5 |
| D05 | `DEGRADED` hides the result and disables export when no guarded output exists. | PASS | contract state-mapping test; UI state logic |
| D06 | The result displays five observation cards, six N/A fields, quality `NOT_ASSESSED` and no confidence value. | PASS | UI test; browser scenario 6 |
| D07 | The result displays score, tier, recommendations, warnings, clinical assessment, reference range, confidence and data quality. | PASS | browser scenario 6; screenshot |
| D08 | Six explicit N/A reasons are displayed. | PASS | `N_A_REASONS`; browser screenshot |
| D09 | The record includes six safety bullets and five scope limits. | PASS | component source; EN/AR screenshots |
| D10 | The draft starts blank for the numeric field and unanswered for all four booleans. | PASS | `TOOL_071_EMPTY_DRAFT`; UI test |
| E01 | The EN dictionary has 116 keys and the AR dictionary has 116 keys. | PASS | i18n parity JSON and test |
| E02 | EN/AR key sets are identical with no empty values. | PASS | i18n test |
| E03 | The GENIUS-12 section renders exactly 12 ordered boxes. | PASS | browser scenario 7; component test |
| E04 | Five CORE boxes are marked: 2, 3, 7, 9 and 12. | PASS | browser scenario 7; genius component |
| E05 | All inputs expose labels, help/range text, grouped tri-state semantics and programmatic invalid state. | PASS | browser accessibility scenario 11; source review |
| E06 | Export is disabled until complete; a full record downloads the fixed 17-row CSV filename. | PASS | UI test; browser scenarios 1, 5 and 8; sample CSV |
| F01 | No localStorage or sessionStorage call exists in any Tool 071 module. | PASS | source scan |
| F02 | No history, draft restoration, auto-save or persistence API is used. | PASS | source scan; UI no-persistence test |
| F03 | No Bio-Dashboard read or write, log adapter or snapshot persistence is used. | PASS | source scan |
| F04 | No AI explainer, provider call or AI insight is attached to Tool 071. | PASS | AI suppression test; browser no-AI scenario |
| F05 | No health observation is posted to an API, analytics endpoint or external origin. | PASS | browser network audit |
| F06 | No supplement, dose or treatment recommendation is generated. | PASS | schema literals; source review |
| F07 | No cloud sync, export upload or cross-device transfer exists. | PASS | source scan; browser network audit |
| F08 | No database, migration, RLS, environment or deployment change is included. | PASS | source change manifest |
| G01 | Focused tests pass 93/93 across 10 files. | PASS | `logs/tool-071-test-output.txt` |
| G02 | Affected regression 056–071 passes 895/895 across 112 files. | PASS | `logs/tool-071-regression-056-071.txt` |
| G03 | TypeScript `tsc --noEmit` exits 0 with no diagnostics. | PASS | `logs/tool-071-typecheck.txt` |
| G04 | Scoped ESLint exits 0 with 0 errors and 0 emitted warnings. | PASS | `logs/tool-071-lint.txt` |
| G05 | Production build exits 0 with 505/505 static pages and emits the route. | PASS | `logs/tool-071-build.log` |
| G06 | EN and AR routes return HTTP 200 and render the expected direction and title. | PASS | `logs/tool-071-server.log`; browser matrix |
| G07 | Browser matrix passes 57/57 checks across 16 scenarios with no horizontal overflow at 390px. | PASS | `artifacts/tool-071-browser-matrix.json` |
| G08 | Source is committed on a feature branch based exactly on accepted `main`. | PASS | source commit `a8110362263bfcc006bad34924a80c9124616034`; parent `358922c2` |

No requirement was marked N/A, no denominator was reduced, and no `BLOCKED` or `PENDING` item was converted to `PASS`.
