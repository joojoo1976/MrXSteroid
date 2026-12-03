# Tool 075 — Atomic Ledger

**Tool:** mrx.tool.075-arterial-health-manager  
**Baseline:** 27dadc89d9dd2068369dc408819d91b4a7076e98  
**Tier:** E3-local  
**Status:** NOT_RELEASED  
**Formula:** 100 × PASS / 71 = 91.55% (PASS_WITH_GAP excluded; FAIL_BASELINE/PENDING/BLOCKED not counted)

| # | Area | Requirement | Status | Evidence |
| --- | --- | --- | --- | --- |
| 1 | discovery | R0 baseline identity, 14-file hash inventory and 14 byte-identical source copies | **PASS** | tool-075-r0-hashes.json; artifacts/tool-075-r0-source/ |
| 2 | discovery | Legacy implementation inspected before any rewrite | **PASS** | tool-075-r0-crosswalk-2026-12-03.md §2 |
| 3 | discovery | Shared catalog, manifest, legacy redirect and AI shell touchpoints identified | **PASS** | tool-075-r0-crosswalk-2026-12-03.md §4 |
| 4 | discovery | R5 P1-P10 proposals crosswalked to an explicit decision | **PASS** | tool-075-r5-crosswalk.md |
| 5 | requirements | AHA/ACC 2025 adult BP category source is explicit | **PASS** | docs/SMARTTOOLS_TOOL_075_ARTERIAL_HEALTH_SOURCES.md |
| 6 | requirements | Five BP category literals are implemented exactly once | **PASS** | schema BP_CATEGORIES; engine tests |
| 7 | requirements | Severe range is above 180 systolic OR above 120 diastolic | **PASS** | engine.test.ts severe boundaries |
| 8 | requirements | Exactly 180/120 is Stage 2, not severe | **PASS** | engine.test.ts boundary cases |
| 9 | requirements | Category is a reference label, not a diagnosis; one reading is insufficient | **PASS** | schema; UI diagnosis panel; DOM test |
| 10 | requirements | Normal rule is SBP <120 and DBP <80 | **PASS** | engine.test.ts; browser en-normal |
| 11 | requirements | Elevated rule is SBP 120-129 and DBP <80 | **PASS** | engine.test.ts |
| 12 | requirements | Stage 1 rule is SBP 130-139 or DBP 80-89 | **PASS** | engine.test.ts; browser ar-stage1 |
| 13 | requirements | Stage 2 rule is SBP >=140 or DBP >=90 below severe | **PASS** | engine.test.ts; browser en-lipids |
| 14 | safety | Severe reading requires recheck after at least one minute | **PASS** | UI severe guidance; browser en-severe |
| 15 | safety | Persistent severe reading requires clinician contact | **PASS** | UI severe guidance; browser en-severe |
| 16 | safety | Serious symptoms require emergency services | **PASS** | UI severe guidance; browser en-severe |
| 17 | safety | Emergency is never determined from one number alone | **PASS** | schema; UI N/A; DOM test |
| 18 | safety | No fixed country-specific emergency number is shown | **PASS** | i18n; privacy source scan |
| 19 | safety | No start/stop/change medication advice | **PASS** | claims C-075-05; contract CSV test |
| 20 | safety | No dietary, supplement or exercise prescription | **PASS** | UI limitations; claims C-075-05 |
| 21 | engine | Pulse pressure = SBP - DBP | **PASS** | engine.test.ts; browser en-normal |
| 22 | engine | MAP = DBP + (SBP - DBP)/3, rounded to one decimal | **PASS** | engine.test.ts; browser en-normal |
| 23 | engine | TC/HDL ratio is rounded to one decimal only when both values exist | **PASS** | engine.test.ts; browser en-lipids |
| 24 | engine | TG/HDL ratio is rounded to one decimal only when both values exist | **PASS** | engine.test.ts; browser en-lipids |
| 25 | engine | No fabricated arterial risk score, weights or bands | **PASS** | schema; engine; browser N/A |
| 26 | engine | No lipid interpretation or universal ratio cut-off | **PASS** | schema; UI N/A; source doc |
| 27 | engine | Age and smoking never alter the computation | **PASS** | engine.test.ts |
| 28 | engine | No trend, history, average or trajectory projection | **PASS** | privacy test; catalog description rewritten |
| 29 | schema | Arterial risk score output is literal NOT_AVAILABLE | **PASS** | schema test; pipeline test |
| 30 | schema | Stiffness band output is literal NOT_AVAILABLE | **PASS** | schema test; UI N/A |
| 31 | schema | Lipid interpretation output is literal NOT_AVAILABLE | **PASS** | schema test; UI N/A |
| 32 | schema | Diagnosis, clinical and emergency outputs are literal NOT_AVAILABLE | **PASS** | schema test; UI N/A |
| 33 | provenance | Confidence is null, never fabricated | **PASS** | schema; CSV test; DOM test |
| 34 | provenance | Reference range is null, never fabricated | **PASS** | schema; UI; CSV |
| 35 | provenance | Data quality is not asserted | **PASS** | schema test |
| 36 | claims | Ten unsupported claims are recorded and suppressed | **PASS** | tool-075-claims-suppression.md; contract test |
| 37 | strictness | Input schema rejects unknown and retired keys | **PASS** | schema test; pipeline test |
| 38 | strictness | Output schema rejects keys outside the canonical envelope | **PASS** | schema test; privacy test |
| 39 | strictness | No runtime z.any escape hatch remains | **PASS** | privacy test |
| 40 | strictness | Exact input echo is preserved and optional absence is null | **PASS** | pipeline test; browser CSV |
| 41 | strictness | record_id is the exact literal arterial-health-reading-v1 | **PASS** | schema test; pipeline test |
| 42 | strictness | Plausibility bounds retain 20-90, 70-240, 40-150, 100-500, 10-150, 30-1000 | **PASS** | schema/contract tests |
| 43 | strictness | Systolic must be greater than diastolic and is never clamped | **PASS** | contract test; DOM invalid test; browser en-invalid |
| 44 | strictness | NaN, Infinity and malformed timestamps are rejected | **PASS** | schema/pipeline tests |
| 45 | strictness | Arabic-Indic digits parse; malformed values do not | **PASS** | contract test; browser ar-stage1 |
| 46 | privacy | No fabricated BP/lipid defaults and empty is not zero | **PASS** | DOM test; browser en-empty |
| 47 | privacy | No auto-draft, load, save, clear-draft or Bio-Dashboard path | **PASS** | privacy test |
| 48 | privacy | No DB, Supabase or server persistence | **PASS** | privacy test |
| 49 | privacy | No localStorage, sessionStorage, cookie or IndexedDB persistence | **PASS** | privacy test |
| 50 | privacy | No network request carries a reading and no health provider is called | **PASS** | tool-075-browser-matrix.json |
| 51 | privacy | No AI context or health-data transfer | **PASS** | privacy test; SmartToolsAIExperience test |
| 52 | privacy | No fake 1970 timestamp or invented generated-at value | **PASS** | privacy test; pipeline test |
| 53 | ui | EMPTY state is blank with no category or result | **PASS** | DOM test; browser en-empty/ar-empty |
| 54 | ui | PARTIAL state does not invent the missing BP value | **PASS** | DOM test; browser en-partial |
| 55 | ui | INVALID state shows a localized field-level error | **PASS** | DOM test; browser en-invalid |
| 56 | ui | FULL state shows category, MAP, PP, ratios and six N/A panels | **PASS** | DOM test; browser en-normal/en-lipids/en-severe |
| 57 | ui | DEGRADED state maps honestly rather than being hidden | **PASS** | contract test |
| 58 | i18n | EN and AR have 116/116 identical keys, no placeholders, and correct RTL/LTR | **PASS** | i18n test; browser en/ar |
| 59 | genius | GENIUS-12 renders exactly twelve boxes in fixed order | **PASS** | browser matrix en-genius |
| 60 | genius | CORE-5 boxes are positioned at 2,3,7,9,12 | **PASS** | DOM test; browser matrix |
| 61 | ui | Mobile 390 and desktop 1440 have no horizontal overflow | **PASS** | browser matrix; screenshots |
| 62 | ui | CSV export is local, 25 lines, and contains explicit N/A | **PASS** | downloads/tool-075-arterial-health-reading.csv |
| 63 | tests | Focused Tool 075 and shared-touchpoint suite is green | **PASS** | logs/focused.log |
| 64 | tests | Full repository has no new failures beyond the recorded baseline | **FAIL_BASELINE** | tool-075-regression-diff.md; logs/full-suite.log; logs/new-failures-isolated.log |
| 65 | verification | Typecheck, scoped lint, production build and route checks pass | **PASS** | logs/typecheck-initial.log; logs/eslint.log; logs/build.log; artifacts/tool-075-route-check.json |
| 66 | external | E4 independent clinical review and sign-off | **BLOCKED** | D-CLIN remains open |
| 67 | external | E5 deployed preview and production observation | **BLOCKED** | D-C4/E5 remain open |
| 68 | external | D-C4 legal/source-pack approval for public claims | **BLOCKED** | D-C4 remains open |
| 69 | external | W18 owner decision for History/Rating surfaces | **PENDING** | D-W18 remains open |
| 70 | release | Release state is not overstated at E3-local | **PASS** | tool-075-closure-report.md |
| 71 | external | Owner release acceptance | **BLOCKED** | owner gate remains open |

## Counts

| Status | Count |
| --- | --- |
| PASS | 65 |
| FAIL_BASELINE | 1 |
| BLOCKED | 4 |
| PENDING | 1 |
| PASS_WITH_GAP | 0 |
| **Total** | **71** |

**E3-local rate:** 65 / 71 = **91.55%**.

> This is not a release approval. E4, E5, D-C4 and owner acceptance remain open.
