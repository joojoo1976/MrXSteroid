# Tool 074 — Atomic Ledger

Denominator: **71**
PASS: **65**
FAIL_BASELINE: **1**
BLOCKED: **4**
PENDING: **1**
PASS_WITH_GAP: **0**
Pass rate: **91.55%**
Status: **NOT RELEASED** (E3-local)

| # | Area | Requirement | Expected | Actual | Status | Evidence |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | discovery | R0 baseline identity, 14-file hash inventory and 8 byte-identical source copies | commit/tree and hashes captured; copies match | d0e64696 / 8317c667; 14 hashed, 8 copied | PASS | tool-074-r0-hashes.json; artifacts/tool-074-r0-source/ |
| 2 | discovery | Seven legacy implementation files inspected before any rewrite | UI, engine, schema, adapter, i18n and route observed | 11 findings F1-F11 recorded with dispositions | PASS | tool-074-r0-crosswalk-2026-12-03.md §2 |
| 3 | discovery | Shared catalog, manifest, legacy redirect and AI shell touchpoints identified | shared touchpoints identified | registry, catalog7, legacy route, R6 manifest and AI shell recorded | PASS | tool-074-change-impact-matrix.md |
| 4 | discovery | R5 P1-P10 proposals crosswalked to an explicit decision | 10/10 proposals decided | 10/10 recorded; no unapproved proposal silently implemented | PASS | tool-074-r5-crosswalk.md |
| 5 | requirements | AHA/ACC 2025 ordinary adult category source is explicit | source URL and reviewed date shown | AHA 2025 guideline and AHA 911 page linked in UI and docs | PASS | docs/SMARTTOOLS_TOOL_074_BP_TRACKER_SOURCES.md; UI source links |
| 6 | requirements | Five category literals are implemented exactly once | Normal/Elevated/Stage 1/Stage 2/Severe | five literals; no extra category | PASS | schema BP_CATEGORIES; engine tests |
| 7 | requirements | Severe range is above 180 systolic OR above 120 diastolic | >180 or >120 | strict greater-than comparison verified | PASS | engine.test.ts severe boundaries |
| 8 | requirements | Exactly 180/120 is Stage 2, not severe | 180/120 -> stage-2-hypertension | 180/120 stage 2; 181/120 and 180/121 severe | PASS | engine.test.ts boundary cases |
| 9 | requirements | Category is a reference label, not a diagnosis | not a diagnosis | diagnosis literal NOT_AVAILABLE; UI copy says not a diagnosis | PASS | schema; UI diagnosis panel; DOM test |
| 10 | requirements | One reading is insufficient for hypertension diagnosis | one reading only | copy and result suppress diagnosis from one reading | PASS | UI disclaimer; claims C-074-01 |
| 11 | requirements | Normal rule is SBP <120 and DBP <80 | both below 120/80 | verified at 119/79 and boundary | PASS | engine.test.ts |
| 12 | requirements | Elevated rule is SBP 120-129 and DBP <80 | 120-129 with DBP <80 | verified at 120/79 and 129/79 | PASS | engine.test.ts |
| 13 | requirements | Stage 1 rule is SBP 130-139 or DBP 80-89 | 130-139 or 80-89 | verified at 130/79 and 129/80 | PASS | engine.test.ts |
| 14 | requirements | Stage 2 rule is SBP >=140 or DBP >=90 below severe | >=140 or >=90 | verified at 140/89 and 139/90 | PASS | engine.test.ts |
| 15 | safety | Severe reading requires recheck after at least one minute | repeat after >=1 minute | guidance rendered in EN and AR | PASS | UI severe guidance; browser matrix en-severe/ar-severe |
| 16 | safety | Persistent severe reading requires clinician contact | contact clinician if persistent | guidance renders this branch without deciding it | PASS | UI severe guidance; browser matrix |
| 17 | safety | Serious symptoms require emergency services | emergency services with serious symptoms | localized symptom-dependent instruction; no automatic branch | PASS | UI severe guidance; browser matrix |
| 18 | safety | Emergency is never determined from one number alone | no numeric emergency determination | emergency_determination NOT_AVAILABLE with symptom/recheck reason | PASS | schema; UI N/A; DOM test |
| 19 | safety | No fixed country-specific emergency number is shown | local emergency services wording | no 911/999 number in Tool 074 UI copy | PASS | i18n; privacy source scan |
| 20 | safety | No start/stop/change medication advice | no medication instruction | medication claim suppressed; no medication UI or CSV row | PASS | claims C-074-06; contract CSV test |
| 21 | engine | MAP is never presented as a treatment target | arithmetic only | explanatory copy says not a treatment target | PASS | UI MAP note; claims C-074-04 |
| 22 | engine | No trend, history, average or threshold projection is calculated | single-reading scope only | no trend/history projection code or UI | PASS | privacy test; catalog description rewritten |
| 23 | engine | No cardiovascular event risk prediction | no risk score | no risk field; claim C-074-08 suppressed | PASS | schema strict output; claims |
| 24 | engine | No pregnancy, device, cuff, posture or symptom inference | no uncollected inference | limitations state these are outside the tool | PASS | UI limitations; i18n |
| 25 | engine | MAP = DBP + (SBP - DBP)/3, rounded to one decimal | 88.3 at 115/75 | 88.3 verified and displayed | PASS | engine.test.ts; browser en-normal |
| 26 | engine | Pulse pressure = SBP - DBP | 40 at 115/75 | 40 verified and displayed | PASS | engine.test.ts; browser en-normal |
| 27 | engine | MAP is not a measure of organ perfusion in this person | not organ perfusion | copy explicitly disclaims organ perfusion | PASS | UI MAP note; i18n |
| 28 | engine | Pulse pressure does not diagnose arterial stiffness or CVD | not a diagnosis | copy explicitly disclaims arterial stiffness/CVD diagnosis | PASS | UI PP note; i18n |
| 29 | schema | Diagnosis is literal NOT_AVAILABLE with an approved reason | literal N/A | NOT_AVAILABLE / NO_APPROVED_DIAGNOSTIC_MODEL | PASS | schema test; result schema |
| 30 | schema | Clinical assessment is literal NOT_AVAILABLE | literal N/A | NOT_AVAILABLE / NO_APPROVED_CLINICAL_MODEL | PASS | schema test; UI N/A |
| 31 | schema | Emergency determination is literal NOT_AVAILABLE | literal N/A | NOT_AVAILABLE / SYMPTOM_AND_RECHECK_REQUIRED | PASS | schema test; UI N/A |
| 32 | provenance | Confidence is null, never fabricated | null | null / NOT_ASSESSED in result, UI and CSV | PASS | schema; CSV test; DOM test |
| 33 | provenance | Reference range is null, never fabricated | null | reference_range null / NOT_AVAILABLE | PASS | schema; UI; CSV |
| 34 | provenance | Data quality is not asserted | not_assessed | dataQuality not_assessed in result and provenance | PASS | schema test |
| 35 | claims | Eight unsupported claims are recorded and suppressed | 8 suppressed claims | C-074-01..08, source null, E0, pending approval | PASS | tool-074-claims-suppression.md |
| 36 | strictness | Input schema rejects unknown and retired keys | strict object | heart_rate, medication and age keys rejected | PASS | schema test; batch test |
| 37 | strictness | Output schema rejects keys outside the canonical envelope | strict object | aiContext/history extras rejected | PASS | schema test |
| 38 | strictness | No runtime z.any escape hatch remains | 0 occurrences | 0 in Tool 074 schema; static test enforces | PASS | schema test |
| 39 | strictness | heart_rate_bpm has no approved purpose and is rejected | not accepted | absent from schema/UI/CSV; rejection tested | PASS | schema test; change impact |
| 40 | strictness | Exact input echo is preserved in observation and result | exact SBP/DBP | echoed unchanged; no rounding of inputs | PASS | pipeline test; engine test |
| 41 | strictness | record_id is the exact literal blood-pressure-reading-v1 | literal record id | literal enforced in observation/result | PASS | schema test |
| 42 | strictness | Plausibility bounds are 70-240 systolic and 40-150 diastolic | inclusive bounds | tested at min-1/min/max/max+1 | PASS | schema/contract tests |
| 43 | strictness | Systolic must be greater than diastolic and is never clamped | reject reversed | 100/110 rejected with field-level issue | PASS | contract test; DOM invalid test |
| 44 | strictness | NaN and Infinity are rejected | reject non-finite | finite() enforced in schema | PASS | schema test |
| 45 | strictness | Arabic-Indic and Eastern Arabic digits parse; malformed values do not | digits accepted, no coercion | 120/80 from Arabic digits; 12.5/1e2/1234 rejected | PASS | contract test; DOM Arabic test |
| 46 | privacy | No 120/80 default and empty is not zero | blank start | EMPTY inputs blank; no result until both present | PASS | DOM test; browser en-empty |
| 47 | privacy | No auto-draft, load, save or clear-draft path | 0 draft calls | 0 draft persistence hooks in Tool 074 sources | PASS | privacy test |
| 48 | privacy | No DB, Supabase or Bio-Dashboard write | 0 writes | 0 database/snapshot code in Tool 074 sources | PASS | privacy test |
| 49 | privacy | No localStorage, sessionStorage, cookie or IndexedDB persistence | 0 storage | static privacy test clean | PASS | privacy test |
| 50 | privacy | No network request carries a reading and no health provider is called | 0 sensitive requests | browser matrix: 0 health requests, 0 sensitive payloads | PASS | tool-074-browser-matrix.json |
| 51 | privacy | No AI context or health-data transfer | 0 AI calls | 0 AI imports/fetch; shared AI explainer excluded for route | PASS | privacy test; SmartToolsAIExperience test |
| 52 | privacy | No duplicate generic GENIUS/AI shell around the tool | single 12-box surface | route added to R6_EXEMPT_SLUGS and AI exclusion list | PASS | manifest test; browser screenshot |
| 53 | ui | EMPTY state is blank with no category or result | EMPTY | verified by DOM and browser | PASS | DOM test; browser en-empty/ar-empty |
| 54 | ui | PARTIAL state does not invent the missing value | PARTIAL, no result | verified with only SBP entered | PASS | DOM test; browser en-partial |
| 55 | ui | INVALID state shows a localized field-level error | INVALID + alert | reversed 100/110 and malformed input verified | PASS | DOM test; browser en-invalid |
| 56 | ui | FULL state shows category, MAP, PP and explicit N/A fields | FULL record | normal and severe readings verified | PASS | DOM test; browser en-normal/en-severe |
| 57 | ui | DEGRADED state maps honestly rather than being hidden | DEGRADED preserved | contract test verifies one-to-one mapping | PASS | contract test |
| 58 | i18n | EN and AR have 98/98 identical keys, no placeholders, and correct RTL/LTR | 98/98 parity; dir=rtl/ltr | parity test passes; section dir verified in browser | PASS | i18n test; browser en/ar |
| 59 | genius | GENIUS-12 renders exactly twelve boxes in fixed order | 12 boxes numbered 1..12 | browser check 12 boxes, order 1..12 | PASS | browser matrix en-genius |
| 60 | genius | CORE-5 boxes are positioned at 2,3,7,9,12 | 5 boxes at fixed positions | browser check 5 core boxes; DOM order test | PASS | DOM test; browser matrix |
| 61 | ui | Mobile 390 and desktop 1440 have no horizontal overflow | no overflow at both widths | 390/1440 checks pass in EN and AR | PASS | browser matrix; screenshots |
| 62 | ui | CSV export is local, 16 rows, and contains explicit N/A | local 16-row CSV | captured CSV has 16 rows, no network and no history | PASS | downloads/tool-074-blood-pressure-reading.csv |
| 63 | tests | Focused Tool 074 and shared-touchpoint suite is green | all focused tests pass | 96/96 across 11 files | PASS | logs/focused.log |
| 64 | tests | Full repository has no new failures beyond the recorded baseline | failure subset of baseline | 46 failed / 7417 passed / 5 skipped; 0 Tool 074 failures; one baseline security failure resolved | FAIL_BASELINE | tool-074-regression-diff.md; logs/regression-rerun.log |
| 65 | verification | Typecheck, scoped lint, production build and route checks pass | tsc 0, eslint 0 errors, build 0 | tsc 0; eslint 0 errors; build compiled; routes 5/5 | PASS | logs/typecheck.log; logs/eslint.log; logs/build-final.log; route-check.json |
| 66 | external | E4 independent clinical review and sign-off | independent clinician approval | not run; no authorized reviewer/approval record | BLOCKED | D-CLIN remains open |
| 67 | external | E5 deployed preview and production observation | authorized deployment ID and preview URL | no deployment authorized in this task | BLOCKED | D-C4/E5 remain open |
| 68 | external | D-C4 legal/source-pack approval for public claims | approved source/legal pack | AHA sources are cited, but no legal/source-pack sign-off | BLOCKED | D-C4 remains open |
| 69 | external | W18 owner decision for History/Rating surfaces | explicit W18 approval or rejection | no W18 approval; both surfaces remain absent | PENDING | D-W18 remains open |
| 70 | release | Release state is not overstated at E3-local | NOT RELEASED | closure report states E3-local, 91.55%, not released | PASS | tool-074-closure-report.md |
| 71 | external | Owner release acceptance | explicit owner acceptance | no owner acceptance recorded | BLOCKED | owner gate remains open |
