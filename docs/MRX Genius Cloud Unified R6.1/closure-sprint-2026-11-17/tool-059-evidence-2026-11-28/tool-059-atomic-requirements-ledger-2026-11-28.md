# Tool 059 — R6.1 Atomic Requirements Ledger

- **Tool:** `mrx.tool.059-androgen-receptor-optimizer`
- **Ledger date:** 2026-11-28
- **Total atomic rows:** 123
- **Applicable rows:** 78
- **Not applicable:** 45
- **PASS:** 74
- **PASS_WITH_GAP:** 3
- **PENDING_OWNER:** 1
- **Strict numerator:** 74/78 = **94.87%**
- **Cycle status:** **CYCLE EXECUTED — NOT RELEASED**

## Denominator rule

Only the 78 applicable rows enter the numerator. The
45 `NOT_APPLICABLE` rows are capabilities that cannot exist
without the retired receptor score, persistence, a clinical source pack, an AI
model or a forecast. They are listed so the exclusion is auditable, not hidden.
`PASS_WITH_GAP` and `PENDING_OWNER` are **not** counted as PASS. `NOT_AVAILABLE`
is not `NOT_APPLICABLE`.

## Gap register

| Gap ID | Requirement | Why it remains a gap | What would close it |
|---|---|---|---|
| `LAYER-GENIUS12-11` | Functional history box | No persistence (W18 not approved); box only states the limitation | Approved retention/consent design and storage |
| `LAYER-GENIUS12-12-RATING` | Functional rating/feedback box | No approved rating model or persistence; box only gives next steps | Approved rating model and privacy review |
| `LAYER-DOMAIN-HM` | Hormonal-health receptor model | No approved receptor assay/model; claims suppressed at E0 | D-C4 specialist evidence pack and validated model |

## Owner gate (outside numerator)

| ID | Gate | Authority | State |
|---|---|---|---|
| `ACC-R6.1-4.a` | Owner acceptance of descriptive scope, gaps and release | Tool owner + clinical safety owner | PENDING_OWNER |

## Atomic rows

| ID | Layer | Atomic requirement | Status | Evidence |
|---|---|---|---|---|
| A-01 | Identity | toolId is exactly mrx.tool.059-androgen-receptor-optimizer | **PASS** | registry.ts:100; registry lookup in pipeline |
| A-02 | Identity | slug is exactly tool-059-androgen-receptor-optimizer | **PASS** | registry.ts:100; route probe 200 |
| A-03 | Identity | version remains 1.0.0 | **PASS** | registry.ts:100; component footer |
| A-04 | Identity | category remains hormonal-health | **PASS** | registry.ts:100; category route 200 |
| A-05 | Identity | EN canonical route preserved | **PASS** | /smarttools/hormonal-health/tool-059-androgen-receptor-optimizer → 200 |
| A-06 | Identity | AR canonical route preserved | **PASS** | /ar/... → 200; AR screenshot |
| A-07 | Identity | accessTier free and order 750 unchanged | **PASS** | registry.ts:100 |
| B-01 | Input | exactly four input fields are declared | **PASS** | FIELD_CONTRACT length 4; contract test |
| B-02 | Input | input schema is strict and rejects extra keys | **PASS** | InputSchema.strict; pipeline test extra key |
| B-03 | Input | all four fields are required with no defaults | **PASS** | schema; EMPTY_DRAFT; component EMPTY test |
| B-04 | Input | training bounds 0..7 enforced | **PASS** | schema; pipeline test training 8 |
| B-05 | Input | sleep bounds 0..14 enforced | **PASS** | schema; component INVALID 20 |
| B-06 | Input | break bounds 0..104 enforced | **PASS** | schema |
| B-07 | Input | cycle bounds 0..52 enforced | **PASS** | schema; pipeline test cycle 54 |
| B-08 | Input | no pre-filled example values on first render | **PASS** | component EMPTY test; four blank values |
| C-01 | Engine | sleep debt formula max(0,49-sleep*7) | **PASS** | engine test 5h→14, 6h→7, 7h→0 |
| C-02 | Engine | DAYS_PER_WEEK constant is 7 | **PASS** | engine constants; formula test |
| C-03 | Engine | sleep reference is 7 h/night and labelled arithmetic | **PASS** | constants_id; design doc; UI copy |
| C-04 | Engine | debt is never negative | **PASS** | engine test 10h→0 |
| C-05 | Engine | all four inputs echoed exactly | **PASS** | engine test fractional vector |
| C-06 | Engine | engine is deterministic and clock-free | **PASS** | engine test determinism; no Date/random |
| C-07 | Engine | no receptor-dependent branch or score | **PASS** | engine source; negative coverage test |
| C-08 | Engine | no intermediate rounding; display only one decimal | **PASS** | engine test 6.5→3.5; UI toFixed(1) |
| D-01 | Result | result schema is strict and typed | **PASS** | ResultSchema.strict; pipeline tests |
| D-02 | Result | formula_id is context-descriptive-v1 | **PASS** | schema literal; CSV/envelope |
| D-03 | Result | constants_id is sleep-reference-7h | **PASS** | schema literal |
| D-04 | Result | claims_suppressed is 7 | **PASS** | schema literal; contract test |
| D-05 | Result | receptor_activity is NOT_AVAILABLE with reason | **PASS** | descriptive schema; component/genius tests |
| D-06 | Result | clinical_assessment is NOT_AVAILABLE with reason | **PASS** | descriptive schema; pipeline test |
| D-07 | Result | reference_range is null | **PASS** | descriptive schema; pipeline test |
| D-08 | Result | no score, band, recommendation or percentile field | **PASS** | negative source/result tests |
| E-01 | States | EMPTY renders no result | **PASS** | component test starts EMPTY |
| E-02 | States | PARTIAL shows remaining count and no primary result | **PASS** | component test PARTIAL |
| E-03 | States | INVALID marks the field aria-invalid and blocks result | **PASS** | component test INVALID |
| E-04 | States | FULL renders debt and receptor NOT_AVAILABLE | **PASS** | component test FULL |
| E-05 | States | DEGRADED exists and substitutes nothing | **PASS** | component state mapping; no fallback code |
| E-06 | States | no persistence, draft or dashboard commit | **PASS** | privacy test; component source scan |
| E-07 | States | no fixed/fabricated timestamp | **PASS** | negative test 1970 absent; runtime ISO |
| E-08 | States | CSV export is user-initiated and typed | **PASS** | genius export test; CSV unit test |
| F-01 | GENIUS-12 | box 1 summary renders state/input count/NA/claims | **PASS** | genius test 12 boxes |
| F-02 | GENIUS-12 | box 2 context values (CORE C1) | **PASS** | genius context test |
| F-03 | GENIUS-12 | box 3 formula and constants (CORE C2) | **PASS** | genius box 3 content |
| F-04 | GENIUS-12 | box 4 input table | **PASS** | genius render |
| F-05 | GENIUS-12 | box 5 sleep scenario recomputes and is labelled not forecast | **PASS** | genius what-if test 5h→14 |
| F-06 | GENIUS-12 | box 6 receptor activity NA with reason | **PASS** | genius box 6 test |
| F-07 | GENIUS-12 | box 7 safety prohibitions (CORE C3) | **PASS** | genius box 7; safety test |
| F-08 | GENIUS-12 | box 8 cross-tool manual links | **PASS** | genius links test |
| F-09 | GENIUS-12 | box 9 evidence sources and 0 clinical (CORE C4) | **PASS** | genius box 9 test |
| F-10 | GENIUS-12 | box 10 export | **PASS** | genius export action test |
| F-11 | GENIUS-12 | box 11 functional history | **PASS_WITH_GAP** | LAYER-GENIUS12-11: panel renders NOT_AVAILABLE; no history stored (W18) |
| F-12 | GENIUS-12 | box 12 functional rating/feedback (CORE C5) | **PASS_WITH_GAP** | LAYER-GENIUS12-12-RATING: panel renders next steps; no rating model |
| G-01 | CORE-5 | C1 maps to box 2 | **PASS** | CORE_MARK; data-core=c1 |
| G-02 | CORE-5 | C2 maps to box 3 | **PASS** | CORE_MARK; data-core=c2 |
| G-03 | CORE-5 | C3 maps to box 7 | **PASS** | CORE_MARK; data-core=c3 |
| G-04 | CORE-5 | C4 maps to box 9 | **PASS** | CORE_MARK; data-core=c4 |
| G-05 | CORE-5 | C5 maps to box 12 (structural; functional gap tracked) | **PASS** | CORE_MARK; data-core=c5 |
| H-01 | i18n | EN/AR key sets are identical | **PASS** | i18n key parity test |
| H-02 | i18n | Arabic tool name and disclaimer translated | **PASS** | i18n AR test; AR render |
| H-03 | i18n | validation errors localized | **PASS** | ISSUE_KEY + AR strings |
| H-04 | i18n | RTL direction applied | **PASS** | dir=rtl; AR screenshot |
| H-05 | i18n | units and field labels localized | **PASS** | field contract labelKey/helpKey + AR JSON |
| H-06 | i18n | all 12 box titles present in both locales | **PASS** | i18n box_1..12 test |
| I-01 | A11y | page exposes a single main landmark | **PASS** | component <main> |
| I-02 | A11y | each input has a programmatic label | **PASS** | label wraps input |
| I-03 | A11y | invalid fields set aria-invalid and aria-describedby | **PASS** | component; INVALID test |
| I-04 | A11y | errors have role=alert | **PASS** | component error span |
| I-05 | A11y | sections and boxes have accessible names | **PASS** | aria-labelledby on sections/boxes |
| I-06 | A11y | GENIUS region has an accessible label | **PASS** | aria-label + data-r6-genius |
| J-01 | Safety | no diagnosis or treatment claim | **PASS** | safety copy; claim suppression |
| J-02 | Safety | no dose, cycle, protocol or supplement recommendation | **PASS** | negative test; safety panel |
| J-03 | Safety | no receptor activity/sensitivity claim | **PASS** | receptor NA literal; 7 claims E0 |
| J-04 | Safety | no confidence, percentile or reference range | **PASS** | confidence null; range null |
| J-05 | Safety | seven unsupported claims suppressed at E0 | **PASS** | TOOL_059_CLAIMS; contract test |
| J-06 | Safety | hormonal-health domain-specific receptor model | **PASS_WITH_GAP** | LAYER-DOMAIN-HM: no approved receptor model; descriptive scope only |
| K-01 | Privacy | no localStorage/sessionStorage/cookie/draft | **PASS** | negative test; privacy doc |
| K-02 | Privacy | no network/AI/provider call | **PASS** | negative test; pipeline local |
| K-03 | Privacy | CSV contains only inputs and descriptive fields | **PASS** | CSV unit test |
| K-04 | Privacy | owner/release approval and E4 authorization | **PENDING_OWNER** | ACC-R6.1-4.a: owner acceptance, D-C4/D-CLIN, deployment ID not provided |
| P-01 | N/A · Measurement/units | metric/imperial conversion | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-02 | N/A · Measurement/units | unit round-trip rescaling | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-03 | N/A · Measurement/units | slider-to-number synchronization | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-04 | N/A · Measurement/units | laboratory assay unit mapping | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-05 | N/A · Measurement/units | body-composition measurement layer | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-06 | N/A · Measurement/units | measurement-method metadata beyond arithmetic | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-07 | N/A · Clinical classification | reference range classification | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-08 | N/A · Clinical classification | score band | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-09 | N/A · Clinical classification | severity classification | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-10 | N/A · Clinical classification | diagnosis | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-11 | N/A · Clinical classification | prognosis | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-12 | N/A · Clinical classification | goal-status panel | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-13 | N/A · Therapy/dose | dose recommendation | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-14 | N/A · Therapy/dose | cycle protocol | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-15 | N/A · Therapy/dose | supplement recommendation | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-16 | N/A · Therapy/dose | injection technique | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-17 | N/A · Therapy/dose | taper schedule | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-18 | N/A · Therapy/dose | PCT plan | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-19 | N/A · Therapy/dose | stack recommendation | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-20 | N/A · Therapy/dose | treatment plan | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-21 | N/A · AI/ML | AI explanation of a receptor result | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-22 | N/A · AI/ML | model confidence | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-23 | N/A · AI/ML | ML prediction | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-24 | N/A · AI/ML | model training | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-25 | N/A · AI/ML | provider call | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-26 | N/A · AI/ML | prompt/context injection | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-27 | N/A · AI/ML | AI consent flow | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-28 | N/A · AI/ML | personalisation | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-29 | N/A · History/persistence | result history | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-30 | N/A · History/persistence | draft autosave | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-31 | N/A · History/persistence | dashboard snapshot | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-32 | N/A · History/persistence | account storage | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-33 | N/A · History/persistence | export history | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-34 | N/A · History/persistence | deletion workflow | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-35 | N/A · History/persistence | cross-device sync | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-36 | N/A · Community/social | cohort comparison | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-37 | N/A · Community/social | ranking/percentile | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-38 | N/A · Community/social | public sharing | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-39 | N/A · Community/social | leaderboard | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-40 | N/A · Visual/forecast | receptor chart | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-41 | N/A · Visual/forecast | score gauge | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-42 | N/A · Visual/forecast | forecast | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-43 | N/A · Visual/forecast | trajectory projection | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-44 | N/A · Visual/forecast | training-day what-if | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |
| P-45 | N/A · Visual/forecast | simulation | **NOT_APPLICABLE** | Retired with the unsupported receptor score; no approved source, no persistence, or no formula dependency. Not in denominator. |

## Verification statement

Every PASS above has an executable test, a source inspection or a captured
artifact. Rows that cannot be verified were not marked PASS. The three gaps and
the owner gate are reported verbatim and are not converted into passes for a
percentage.
