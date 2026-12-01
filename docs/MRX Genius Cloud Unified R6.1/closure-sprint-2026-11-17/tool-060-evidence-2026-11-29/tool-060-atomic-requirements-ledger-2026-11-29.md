# Tool 060 — R6.1 Atomic Requirements Ledger

- **Tool:** `mrx.tool.060-5-alpha-conversion-calculator`
- **Ledger date:** 2026-11-29
- **Total atomic rows:** 126
- **Applicable rows:** 81
- **Not applicable:** 45
- **PASS:** 77
- **PASS_WITH_GAP:** 3
- **PENDING_OWNER:** 1
- **Strict numerator:** 77/81 = **95.06%**
- **Cycle status:** **CYCLE EXECUTED — NOT RELEASED**

## Denominator rule

Only the 81 applicable rows enter the numerator. The 45 NOT_APPLICABLE rows describe capabilities that cannot exist without the retired conversion model, persistence, an approved clinical source pack, an AI model or a forecast. They are listed so the exclusion is auditable. PASS_WITH_GAP and PENDING_OWNER are not counted as PASS. NOT_AVAILABLE is not NOT_APPLICABLE.

The denominator was derived for Tool 060 from its three-control contract after the R0 audit; it does not reuse the 78/95/123 denominators of Tools 056–059. HTTP probes were captured after the production build; A-05/A-06 now count as PASS. The percentage is final for this cycle at 77/81, subject to the recorded gaps and owner gate.

## Gap register

| Gap ID | Requirement | Why it remains a gap | What would close it |
|---|---|---|---|
| `LAYER-GENIUS12-11` | Functional history box | No persistence (W18 not approved); box states the limitation | Approved retention/consent design and storage |
| `LAYER-GENIUS12-12-RATING` | Functional rating/feedback box | No approved rating model or persistence; box gives next steps only | Approved rating model and privacy review |
| `LAYER-DOMAIN-HM` | Approved clinical DHT/testosterone interpretation model | No approved model or source; the ratio is arithmetic only | D-C4 specialist evidence pack and qualified clinical review |

## Owner gate (outside numerator)

| ID | Gate | Authority | State |
|---|---|---|---|
| `ACC-R6.1-4.a` | Owner acceptance of descriptive scope, gaps and release | Tool owner + clinical safety owner | PENDING_OWNER |

## Atomic rows

| ID | Layer | Atomic requirement | Status | Evidence |
|---|---|---|---|---|
| A-01 | Identity | toolId is exactly mrx.tool.060-5-alpha-conversion-calculator | **PASS** | registry.ts:101; registry lookup in pipeline test |
| A-02 | Identity | slug is exactly tool-060-5-alpha-conversion-calculator | **PASS** | registry.ts:101; registry test |
| A-03 | Identity | version remains 1.0.0 | **PASS** | registry.ts:101; component footer |
| A-04 | Identity | category remains pharmacokinetics and order 760 | **PASS** | registry.ts:101; categories.ts:143 |
| A-05 | Identity | EN canonical hierarchical route preserved | **PASS** | route-probe.json: EN 200; one `<main>`; 12 boxes |
| A-06 | Identity | AR canonical hierarchical route preserved | **PASS** | route-probe.json: AR 200, RTL, Arabic title |
| A-07 | Identity | accessTier remains free and stackStatus layered | **PASS** | registry.ts:101 |
| B-01 | Input | exactly three controls are declared: total T, DHT, assay comparability | **PASS** | FIELD_CONTRACT length 3; contract test |
| B-02 | Input | input schema is strict and rejects extra keys | **PASS** | DhtRatioInputSchema.strict; pipeline extra-key test |
| B-03 | Input | all three controls are required with no defaults | **PASS** | EMPTY_DRAFT; component EMPTY test |
| B-04 | Input | total testosterone bounds 1..5000 ng/dL enforced | **PASS** | schema; pipeline test 5001 rejected |
| B-05 | Input | DHT bounds 1..1000 ng/dL enforced | **PASS** | schema; pipeline/component test 0 rejected |
| B-06 | Input | assay comparability accepts only the two declared values | **PASS** | schema enum; contract invalid option test |
| B-07 | Input | no pre-filled example values on first render | **PASS** | component EMPTY test; three blank controls |
| B-08 | Input | unit is ng/dL only and no unit conversion is offered | **PASS** | schema field names; contract/UI unit label |
| C-01 | Engine | ratio = (measured DHT / measured total T) x 100 | **PASS** | engine test 800/80 -> 10.00 |
| C-02 | Engine | percent scale constant is exactly 100 | **PASS** | PERCENT_SCALE=100; engine test |
| C-03 | Engine | ratio_definition is measured-dht-over-testosterone-v1 | **PASS** | schema literal; engine test |
| C-04 | Engine | result rounds to two decimals | **PASS** | engine test 300/70 -> 23.33 |
| C-05 | Engine | all measured inputs are echoed exactly | **PASS** | engine test echo |
| C-06 | Engine | engine is deterministic and clock-free | **PASS** | determinism test; no Date/random in engine |
| C-07 | Engine | no conversion factor, enzyme-activity or inhibitor branch | **PASS** | runtime-negative test; source inspection |
| C-08 | Engine | ratio remains within the declared guard 0.02..100000 | **PASS** | extreme vectors 1/1000 and 5000/1 |
| C-09 | Engine | comparability maps same->ESTABLISHED and unknown->NOT_ESTABLISHED only | **PASS** | engine test; no interpretation branch |
| D-01 | Result | canonical result schema is strict and typed | **PASS** | DhtRatioResultSchema.strict; pipeline tests |
| D-02 | Result | formula_id is ratio-arithmetic-v1 | **PASS** | schema literal; CSV/envelope |
| D-03 | Result | constants_id is percent-scale-100 | **PASS** | schema literal |
| D-04 | Result | claims_suppressed is 9 | **PASS** | schema literal; contract test |
| D-05 | Result | conversion_fraction is NOT_AVAILABLE with a fixed reason | **PASS** | descriptive schema; component/genius tests |
| D-06 | Result | clinical_assessment is NOT_AVAILABLE with a fixed reason | **PASS** | descriptive schema; pipeline test |
| D-07 | Result | reference_range is null | **PASS** | descriptive schema; pipeline test |
| D-08 | Result | no score, band, dose, dht estimate or percentile field | **PASS** | negative result tests |
| E-01 | States | EMPTY renders no result | **PASS** | component EMPTY test |
| E-02 | States | PARTIAL shows remaining count and no primary result | **PASS** | component PARTIAL test |
| E-03 | States | INVALID marks the field aria-invalid and blocks result | **PASS** | component INVALID test |
| E-04 | States | FULL renders the measured ratio and explicit NA outputs | **PASS** | component FULL test |
| E-05 | States | DEGRADED exists and substitutes nothing | **PASS** | mocked guarded-pipeline failure test |
| E-06 | States | no persistence, draft, dashboard save or account storage | **PASS** | runtime-negative source scan; no storage API |
| E-07 | States | no fixed or fabricated timestamp | **PASS** | negative test 1970 absent; runtime ISO |
| E-08 | States | CSV export is user-initiated and typed | **PASS** | genius disabled-before-result test; CSV unit test |
| F-01 | GENIUS-12 | box 1 delivers KPI summary | **PASS** | genius render/test |
| F-02 | GENIUS-12 | box 2 delivers Primary result | **PASS** | genius render/test |
| F-03 | GENIUS-12 | box 3 delivers Formula | **PASS** | genius render/test |
| F-04 | GENIUS-12 | box 4 delivers Inputs summary | **PASS** | genius render/test |
| F-05 | GENIUS-12 | box 5 delivers What-if | **PASS** | genius render/test |
| F-06 | GENIUS-12 | box 6 delivers Sensitivity | **PASS** | genius render/test |
| F-07 | GENIUS-12 | box 7 delivers Safety | **PASS** | genius render/test |
| F-08 | GENIUS-12 | box 8 delivers Cross-tool | **PASS** | genius render/test |
| F-09 | GENIUS-12 | box 9 delivers Evidence | **PASS** | genius render/test |
| F-10 | GENIUS-12 | box 10 delivers Export | **PASS** | genius render/test |
| F-11 | GENIUS-12 | box 11 delivers History | **PASS_WITH_GAP** | LAYER-GENIUS12-11: box renders NOT_AVAILABLE; no W18 persistence |
| F-12 | GENIUS-12 | box 12 delivers Feedback / rating and next actions | **PASS_WITH_GAP** | LAYER-GENIUS12-12-RATING: box renders next steps; no approved rating service |
| G-01 | CORE-5 | C1 maps to box 2 primary result | **PASS** | CORE_MARK; data-core=c1 test |
| G-02 | CORE-5 | C2 maps to box 3 formula | **PASS** | CORE_MARK; data-core=c2 test |
| G-03 | CORE-5 | C3 maps to box 7 safety | **PASS** | CORE_MARK; data-core=c3 test |
| G-04 | CORE-5 | C4 maps to box 9 evidence | **PASS** | CORE_MARK; data-core=c4 test |
| G-05 | CORE-5 | C5 maps to box 12 next actions (functional rating gap tracked) | **PASS** | CORE_MARK; data-core=c5 test |
| H-01 | i18n | EN/AR key sets are identical | **PASS** | i18n parity test (103 keys) |
| H-02 | i18n | Arabic tool name translated | **PASS** | i18n AR test; AR render |
| H-03 | i18n | validation errors localized | **PASS** | ISSUE_KEY + AR JSON |
| H-04 | i18n | RTL direction applied | **PASS** | dir=rtl component test |
| H-05 | i18n | field labels and ng/dL unit localized | **PASS** | field contract labelKey/helpKey; AR JSON |
| H-06 | i18n | all 12 box titles present in both locales | **PASS** | i18n box_1..12 test |
| H-07 | i18n | conversion and clinical NA reasons localized | **PASS** | conversion_na_reason/clinical_na_reason in both locales |
| I-01 | A11y | page exposes a main landmark | **PASS** | component <main>; route HTML inspected |
| I-02 | A11y | each control has a programmatic label | **PASS** | label wraps input/select |
| I-03 | A11y | invalid fields set aria-invalid and aria-describedby | **PASS** | component; INVALID test |
| I-04 | A11y | errors have role=alert | **PASS** | component error span |
| I-05 | A11y | sections and boxes have accessible names | **PASS** | aria-labelledby on sections/boxes |
| I-06 | A11y | GENIUS region has an accessible label | **PASS** | aria-label + data-r6-genius |
| J-01 | Safety | no diagnosis, classification or treatment claim | **PASS** | safety copy; clinical NA |
| J-02 | Safety | no dose, cycle, inhibitor protocol or supplement recommendation | **PASS** | negative test; safety panel |
| J-03 | Safety | no claim of in-vivo conversion or enzyme activity | **PASS** | conversion NA literal; 9 claims E0 |
| J-04 | Safety | no confidence, percentile or reference range | **PASS** | confidence null; range null |
| J-05 | Safety | nine unsupported claims suppressed at E0 | **PASS** | TOOL_060_CLAIMS; contract test |
| J-06 | Safety | assay comparability declaration is not verified or overclaimed | **PASS** | ESTABLISHED/NOT_ESTABLISHED copy; no lab verification |
| J-07 | Safety | approved clinical DHT/testosterone interpretation model | **PASS_WITH_GAP** | LAYER-DOMAIN-HM: no approved model or source; descriptive ratio only |
| K-01 | Privacy | 060 code adds no localStorage/sessionStorage/cookie/draft for health values | **PASS** | negative test scans 060 source; shared locale/unit preference is outside this claim |
| K-02 | Privacy | no network, AI or provider call | **PASS** | negative test; pipeline local |
| K-03 | Privacy | CSV contains only inputs, ratio and unavailability reasons | **PASS** | CSV unit test |
| K-04 | Privacy | owner/release approval and E4 authorization | **PENDING_OWNER** | ACC-R6.1-4.a: owner acceptance, D-C4/D-CLIN, deployment ID not provided |
| P-01 | N/A · Measurement/units | metric/imperial conversion | **NOT_APPLICABLE** | unit conversion is prohibited; ng/dL only; excluded from denominator. |
| P-02 | N/A · Measurement/units | unit round-trip rescaling | **NOT_APPLICABLE** | no unit selector or conversion engine; excluded from denominator. |
| P-03 | N/A · Measurement/units | slider-to-number synchronization | **NOT_APPLICABLE** | three native inputs, no slider; excluded from denominator. |
| P-04 | N/A · Measurement/units | laboratory assay unit mapping | **NOT_APPLICABLE** | assay declaration only; no unit mapping; excluded from denominator. |
| P-05 | N/A · Measurement/units | body-composition measurement layer | **NOT_APPLICABLE** | no body-composition input; excluded from denominator. |
| P-06 | N/A · Measurement/units | measurement-method metadata beyond comparability | **NOT_APPLICABLE** | only same/different-or-unknown is collected; excluded from denominator. |
| P-07 | N/A · Clinical classification | reference range classification | **NOT_APPLICABLE** | no approved range (D-C4/D-CLIN); excluded from denominator. |
| P-08 | N/A · Clinical classification | score band | **NOT_APPLICABLE** | no score or band; excluded from denominator. |
| P-09 | N/A · Clinical classification | severity classification | **NOT_APPLICABLE** | no clinical classification; excluded from denominator. |
| P-10 | N/A · Clinical classification | diagnosis | **NOT_APPLICABLE** | prohibited; excluded from denominator. |
| P-11 | N/A · Clinical classification | prognosis | **NOT_APPLICABLE** | no model; excluded from denominator. |
| P-12 | N/A · Clinical classification | goal-status panel | **NOT_APPLICABLE** | no treatment goal; excluded from denominator. |
| P-13 | N/A · Therapy/dose | dose recommendation | **NOT_APPLICABLE** | prohibited; excluded from denominator. |
| P-14 | N/A · Therapy/dose | cycle protocol | **NOT_APPLICABLE** | prohibited; excluded from denominator. |
| P-15 | N/A · Therapy/dose | supplement recommendation | **NOT_APPLICABLE** | prohibited; excluded from denominator. |
| P-16 | N/A · Therapy/dose | injection technique | **NOT_APPLICABLE** | out of scope; excluded from denominator. |
| P-17 | N/A · Therapy/dose | taper schedule | **NOT_APPLICABLE** | out of scope; excluded from denominator. |
| P-18 | N/A · Therapy/dose | PCT plan | **NOT_APPLICABLE** | out of scope; excluded from denominator. |
| P-19 | N/A · Therapy/dose | stack recommendation | **NOT_APPLICABLE** | prohibited; excluded from denominator. |
| P-20 | N/A · Therapy/dose | treatment plan | **NOT_APPLICABLE** | prohibited; excluded from denominator. |
| P-21 | N/A · AI/ML | AI explanation of the ratio | **NOT_APPLICABLE** | no AI/provider context (retired); excluded from denominator. |
| P-22 | N/A · AI/ML | model confidence | **NOT_APPLICABLE** | confidence null; excluded from denominator. |
| P-23 | N/A · AI/ML | ML prediction | **NOT_APPLICABLE** | no model; excluded from denominator. |
| P-24 | N/A · AI/ML | model training | **NOT_APPLICABLE** | no model; excluded from denominator. |
| P-25 | N/A · AI/ML | provider call | **NOT_APPLICABLE** | no network; excluded from denominator. |
| P-26 | N/A · AI/ML | prompt/context injection | **NOT_APPLICABLE** | retired from legacy surface; excluded from denominator. |
| P-27 | N/A · AI/ML | AI consent flow | **NOT_APPLICABLE** | no AI feature; excluded from denominator. |
| P-28 | N/A · AI/ML | personalisation | **NOT_APPLICABLE** | no account model; excluded from denominator. |
| P-29 | N/A · History/persistence | result history | **NOT_APPLICABLE** | W18 not approved; excluded from denominator. |
| P-30 | N/A · History/persistence | draft autosave | **NOT_APPLICABLE** | no persistence; excluded from denominator. |
| P-31 | N/A · History/persistence | dashboard snapshot | **NOT_APPLICABLE** | no dashboard write; excluded from denominator. |
| P-32 | N/A · History/persistence | account storage | **NOT_APPLICABLE** | no account storage; excluded from denominator. |
| P-33 | N/A · History/persistence | export history | **NOT_APPLICABLE** | download only; excluded from denominator. |
| P-34 | N/A · History/persistence | deletion workflow | **NOT_APPLICABLE** | nothing stored; excluded from denominator. |
| P-35 | N/A · History/persistence | cross-device sync | **NOT_APPLICABLE** | nothing stored; excluded from denominator. |
| P-36 | N/A · Community/social | cohort comparison | **NOT_APPLICABLE** | no cohort data; excluded from denominator. |
| P-37 | N/A · Community/social | ranking/percentile | **NOT_APPLICABLE** | no ranking; excluded from denominator. |
| P-38 | N/A · Community/social | public sharing | **NOT_APPLICABLE** | no sharing; excluded from denominator. |
| P-39 | N/A · Community/social | leaderboard | **NOT_APPLICABLE** | no leaderboard; excluded from denominator. |
| P-40 | N/A · Visual/forecast | ratio chart | **NOT_APPLICABLE** | no chart; arithmetic text only; excluded from denominator. |
| P-41 | N/A · Visual/forecast | score gauge | **NOT_APPLICABLE** | no score; excluded from denominator. |
| P-42 | N/A · Visual/forecast | forecast conversion | **NOT_APPLICABLE** | no validated conversion model; excluded from denominator. |
| P-43 | N/A · Visual/forecast | trajectory projection | **NOT_APPLICABLE** | no longitudinal data; excluded from denominator. |
| P-44 | N/A · Visual/forecast | DHT what-if interpreted biologically | **NOT_APPLICABLE** | what-if is arithmetic only, explicitly labelled; excluded from denominator. |
| P-45 | N/A · Visual/forecast | simulation | **NOT_APPLICABLE** | no simulation; excluded from denominator. |

## Verification statement

Every PASS above has an executable test, source inspection or captured artifact listed in the evidence column. Rows that could not be verified were not marked PASS. The three functional gaps and the owner gate are reported verbatim and are not converted into passes.