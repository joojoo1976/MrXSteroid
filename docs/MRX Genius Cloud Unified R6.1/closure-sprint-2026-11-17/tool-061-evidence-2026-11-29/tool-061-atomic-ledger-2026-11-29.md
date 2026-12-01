# Tool 061 — Atomic Ledger (fixed denominator)

- **Date fixed:** 2026-11-29
- **Total rows:** 78
- **N/A rows:** 2
- **Applicable denominator:** 76
- **Status at closure:** PASS 73 / PASS_WITH_GAP 3 / N/A 2
- **Strict numerator:** 73/76 = **96.05%**
- **Cycle status:** **CYCLE EXECUTED — NOT RELEASED**

> The denominator was fixed before implementation at 78 rows / 2 N/A / 76 applicable. N/A rows are excluded only because the requirement is not applicable, not because it failed. PASS_WITH_GAP and PENDING_OWNER are not counted as PASS. No row was deleted or reclassified to raise the percentage.

> The three gaps are K-01 and K-02 (local headless-Chrome E3 evidence, not E4 deployment) and I-02 (the global Smart Tools shell makes SEO/geo/translation requests without any 061 health value). E4 remains unachieved and is recorded outside the numerator as an owner gate.

| ID | Area | Atomic requirement | Applicability | Evidence | Status |
|---|---|---|---|---|---|
| A-01 | Identity | Registry toolId/slug/version/tier/order/href remain unchanged | APPLICABLE | lib/tools/registry.ts:102 | PASS |
| A-02 | Identity | Catalog slug/href/category/status/title agree with registry | APPLICABLE | lib/tools/smartToolsCatalog7.ts:20; lib/tools/categories.ts:144 | PASS |
| A-03 | Identity | R6 manifest marks Tool061 as hasOwnBoxes so generic boxes do not duplicate | APPLICABLE | lib/tools/r6/manifest.ts; manifest test | PASS |
| A-04 | Routing | EN and AR source routes resolve the dedicated component | APPLICABLE | app/smarttools/[category]/[tool]/page.tsx; browser evidence | PASS |
| B-01 | Input | Strict object accepts only declared fields; extra keys rejected | APPLICABLE | schema; pipeline negative test | PASS |
| B-02 | Input | weekly_shed_counts length is 3..12 | APPLICABLE | schema; engine test; UI test | PASS |
| B-03 | Input | Every count is an integer from 0 to 500 | APPLICABLE | schema; engine test; UI test | PASS |
| B-04 | Input | No default values or prefilled observations | APPLICABLE | TOOL_061_EMPTY_DRAFT; UI test | PASS |
| B-05 | Input | Norwood stage is optional null or integer 1..7; never inferred | APPLICABLE | schema; evaluator; UI test | PASS |
| B-06 | Input | Retired on_5ari and weeks_since_start are rejected | APPLICABLE | pipeline negative test | PASS |
| B-07 | Input | NaN, Infinity, floats and strings are rejected | APPLICABLE | schema; pipeline negative test | PASS |
| B-08 | Input | Parser accepts comma/space/newline separators and never silently drops a bad token | APPLICABLE | contract parser tests | PASS |
| B-09 | Input | EMPTY/PARTIAL/INVALID/READY states are accurate | APPLICABLE | contract tests; UI tests | PASS |
| B-10 | Input | Field errors are localized and linked with aria-describedby | APPLICABLE | UI test EN/AR | PASS |
| C-01 | Engine | Mean is arithmetic sum divided by count, rounded to one decimal | APPLICABLE | engine; engine tests | PASS |
| C-02 | Engine | Entry count equals the number of accepted weekly counts | APPLICABLE | engine test | PASS |
| C-03 | Engine | Minimum and maximum equal the entered extrema | APPLICABLE | engine test | PASS |
| C-04 | Engine | Reported change equals last count minus first count | APPLICABLE | engine test | PASS |
| C-05 | Engine | Direction is increased/decreased/unchanged from the sign only | APPLICABLE | engine test | PASS |
| C-06 | Engine | Identical input produces identical result | APPLICABLE | engine/pipeline test | PASS |
| C-07 | Engine | No stable/monitor/accelerated band or Norwood band exists | APPLICABLE | engine source; negative test | PASS |
| C-08 | Engine | No referral, drug, 5-ARI or shedding warning exists | APPLICABLE | engine source; negative test | PASS |
| C-09 | Engine | No prediction, DHT inference, density, photo or treatment claim exists | APPLICABLE | engine source; safety tests | PASS |
| C-10 | Engine | Formula and constants identifiers are explicit and traceable | APPLICABLE | result schema; pipeline test | PASS |
| D-01 | Contract | Result schema is strict and contains no z.any() | APPLICABLE | schema; schema audit | PASS |
| D-02 | Contract | Clinical/stage/trend/DHT fields are NOT_AVAILABLE with stable reasons | APPLICABLE | descriptive schema; pipeline test | PASS |
| D-03 | Contract | Pipeline guards raw input, engine result, descriptive result and envelope | APPLICABLE | pipeline; negative tests | PASS |
| D-04 | Contract | Provenance is manual, confidence null, quality not_assessed, no reference range | APPLICABLE | pipeline test; adapter audit | PASS |
| D-05 | Contract | Key findings are descriptive only and include no diagnosis | APPLICABLE | pipeline test | PASS |
| D-06 | Contract | CSV contains only entered values, arithmetic and N/A reasons | APPLICABLE | contract CSV test | PASS |
| D-07 | Contract | CSV timestamp comes from the canonical output, not a fabricated epoch | APPLICABLE | contract test; UI export | PASS |
| D-08 | Contract | SEO neighbor links are valid and unchanged | APPLICABLE | pipeline test; registry | PASS |
| E-01 | Safety | All suppressed claims are E0, unsourced and marked suppressed | APPLICABLE | contract claims test | PASS |
| E-02 | Safety | Capability states what the tool cannot do | APPLICABLE | contract capability test | PASS |
| E-03 | Safety | Limitations are visible in EN and AR | APPLICABLE | UI test; i18n parity | PASS |
| E-04 | Safety | No unsourced clinical threshold or reference range is displayed | APPLICABLE | source scan; UI/browser evidence | PASS |
| E-05 | Safety | No diagnosis, cause, prognosis, prediction or clinical staging | APPLICABLE | source scan; safety tests | PASS |
| E-06 | Safety | No AI, photo, drug, dose or treatment-success claim or control | APPLICABLE | source scan; UI test | PASS |
| F-01 | UI | Starts EMPTY with blank fields and no result | APPLICABLE | UI test | PASS |
| F-02 | UI | PARTIAL shows progress and no result | APPLICABLE | UI test | PASS |
| F-03 | UI | INVALID shows localized errors, aria-invalid and no result | APPLICABLE | UI test | PASS |
| F-04 | UI | FULL shows mean, count, range, change and N/A reasons | APPLICABLE | UI test; screenshots | PASS |
| F-05 | UI | DEGRADED never substitutes a value when the pipeline fails | APPLICABLE | degraded test | PASS |
| F-06 | UI | No draft, save, dashboard, sync or AI-context control | APPLICABLE | UI source; UI test | PASS |
| F-07 | UI | Inputs have labels, table has caption, result has aria-live | APPLICABLE | UI source; a11y test | PASS |
| F-08 | UI | What-if replaces the latest count and labels itself a scenario | APPLICABLE | GENIUS test; UI test | PASS |
| F-09 | UI | Feedback is session-only; History is explicitly NOT_AVAILABLE | APPLICABLE | UI test; GENIUS test | PASS |
| G-01 | GENIUS | Exactly twelve GENIUS boxes render | APPLICABLE | GENIUS test | PASS |
| G-02 | GENIUS | CORE-5 marks boxes 2,3,7,9,12 and only those | APPLICABLE | GENIUS test | PASS |
| G-03 | GENIUS | Primary, formula, safety, evidence and feedback content is requirement-specific | APPLICABLE | GENIUS test; browser evidence | PASS |
| G-04 | GENIUS | History box states W18 NOT_AVAILABLE and no persistence workaround | APPLICABLE | GENIUS test; source scan | PASS |
| G-05 | GENIUS | Export is local and cross-tool links are manual only | APPLICABLE | GENIUS test; CSV test | PASS |
| G-06 | GENIUS | Generic R6 shell does not add duplicate boxes to 061 | APPLICABLE | manifest test; browser evidence | PASS |
| H-01 | i18n | English dictionary contains every referenced key | APPLICABLE | i18n parity test | PASS |
| H-02 | i18n | Arabic dictionary contains every referenced key | APPLICABLE | i18n parity test | PASS |
| H-03 | i18n | Arabic renders RTL with no English UI fragment | APPLICABLE | UI test; browser evidence | PASS |
| H-04 | i18n | No key resolves to undefined or the literal 'undefined' | APPLICABLE | UI test; source scan | PASS |
| H-05 | i18n | Unit conversion for counts | N/A | No convertible unit; counts/week only | N/A |
| I-01 | Privacy | No localStorage/sessionStorage/cookie/draft for health values | APPLICABLE | source scan; runtime test | PASS |
| I-02 | Privacy | No network, cloud, AI or external-service request | APPLICABLE | source scan; browser network log | PASS_WITH_GAP |
| I-03 | Privacy | No image, camera, upload or image storage | APPLICABLE | source scan; UI test | PASS |
| I-04 | Privacy | Temporary-session boundary is stated; refresh clears values | APPLICABLE | UI copy; browser reload test | PASS |
| I-05 | Privacy | Cloud sync/session persistence implementation | N/A | W18 not approved; implementation prohibited | N/A |
| J-01 | Quality | Engine tests cover arithmetic and boundaries | APPLICABLE | engine test | PASS |
| J-02 | Quality | Contract/pipeline tests cover empty, partial, invalid, extra, non-finite and retired fields | APPLICABLE | contract/pipeline tests | PASS |
| J-03 | Quality | UI/GENIUS/i18n tests pass EN and AR | APPLICABLE | component tests | PASS |
| J-04 | Quality | Shared 061–080 header-preference test still passes | APPLICABLE | header test | PASS |
| J-05 | Quality | Focused regression suite passes without lowering assertions | APPLICABLE | test log | PASS |
| J-06 | Quality | TypeScript passes with no errors | APPLICABLE | tsc log | PASS |
| J-07 | Quality | Scoped ESLint passes with no new errors | APPLICABLE | eslint log | PASS |
| J-08 | Quality | Next production build succeeds | APPLICABLE | build log | PASS |
| J-09 | Quality | Shared-file changes have a Change Impact Matrix and before/after hashes | APPLICABLE | change impact document; SHA256SUMS | PASS |
| J-10 | Quality | Historical Tool056–060 files and evidence remain unchanged | APPLICABLE | before/after hash comparison | PASS |
| K-01 | Evidence | EN route verified in a real browser (E4) | APPLICABLE | browser evidence + screenshot | PASS_WITH_GAP |
| K-02 | Evidence | AR route verified in a real browser (E4) | APPLICABLE | browser evidence + screenshot | PASS_WITH_GAP |
| K-03 | Evidence | Mobile 390px check shows no horizontal overflow | APPLICABLE | browser evidence + screenshot | PASS |
| K-04 | Evidence | Screenshots, logs and SHA256SUMS verify | APPLICABLE | SHA256SUMS check log | PASS |
| K-05 | Evidence | Arabic closure and open gates are evidence-linked | APPLICABLE | closure; open-gates document | PASS |

## Fixed percentage rule

Percentage = PASS rows / 76 applicable rows. PASS_WITH_GAP is not PASS. PENDING_OWNER and BLOCKED are not PASS. N/A rows are reported separately and cannot be added to PASS.
