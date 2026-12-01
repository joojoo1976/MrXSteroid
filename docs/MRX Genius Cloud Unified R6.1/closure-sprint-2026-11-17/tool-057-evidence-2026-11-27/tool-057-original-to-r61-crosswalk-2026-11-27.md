# Tool 057 — Original → R6.1 Crosswalk

**Baseline:** the pre-change working tree recorded in `forensic-before-2026-11-27.md` (9 before-hashes, 15 deviations). **Target:** the R6.1 standard as implemented by the reference tool 039 and the closed cycles 054–056.

## 1. Deviation closure matrix

| ID | Before (deviation) | R6.1 requirement | After (change) | Proof | Status |
| --- | --- | --- | --- | --- | --- |
| D-057-01 | simplified linear model, not the published equation | math engine owns a sourced closed form | `N = 0.5217A + 1`, `FT = 2T/(x+√(x²+4NT))` | engine 10/10; 448-case equivalence | **CLOSED** |
| D-057-02 | mixed `66441` with `3.6e4` | one coherent model, one molar mass | `FREE_T_CONSTANTS_V1` only: 288.42, 0.5217, +1, ×10 | constants test; source scan | **CLOSED** |
| D-057-03 | tests pinned 93.1 / 1.9 | independent golden cases | A 112.4 / 2.25 and B 47.8 / 4.78 hand-checked | engine goldens | **CLOSED** |
| D-057-04 | 1.5 % / 2.5 % bands | no unsourced classification | bands removed; text says unapproved and suppressed | component band test; schema has no `band` | **CLOSED** |
| D-057-05 | SHBG 20 / 55 codes | no unsourced thresholds | removed from engine/UI; kept only as historical audit data | negative source scan; claims inventory | **CLOSED** |
| D-057-06 | confidence 0.85/0.75, range 15–50 | honest provenance | `confidence: null`, `dataQuality: not_assessed`, `reference_range: null` | pipeline 9/9; schema literals | **CLOSED** |
| D-057-07 | fabricated defaults 500/30/4.2 | EMPTY on first render | `TOOL_057_EMPTY_DRAFT` all blank | component EMPTY test | **CLOSED** |
| D-057-08 | `''` coerced to `0` | never invent a value | blanks are unanswered; regex rejects partial numbers | component PARTIAL/INVALID tests | **CLOSED** |
| D-057-09 | draft/dashboard persistence | no persistence without W18 | no storage API, no commit, `data-r6-persistence="none"` | Storage spy 0 calls; privacy doc | **CLOSED (scope)** |
| D-057-10 | epoch timestamps | real provenance | caller-injected ISO timestamps, rendered | component FULL test | **CLOSED** |
| D-057-11 | `z.any()`, band/warnings in result | strict schemas | strict objects, literal clinical fields, no `any` | negative source scan; schema tests | **CLOSED** |
| D-057-12 | no guarded pipeline | layered pipeline | `runFreeTestosterone` with 5 gates | pipeline 9/9 + DEGRADED test | **CLOSED** |
| D-057-13 | no states / no GENIUS | 5 states + GENIUS-12 + CORE-5 + capability | all implemented | component 12/12; GENIUS 12/12 | **CLOSED** |
| D-057-14 | raw codes, 9-key i18n | bilingual typed copy | 141 keys per locale, typed claim labels | i18n 7/7 | **CLOSED** |
| D-057-15 | evidence drift / partial artifact hashes | full artifact hash set | 9 before-hashes + after-hashes + SHA256SUMS | this evidence pack | **CLOSED** |

## 2. Where the old behaviour survives (audit only)

| Old artefact | New home | Can it reach the UI? |
| --- | --- | --- |
| `TOOL_057_HISTORICAL_BANDS` (1.5/2.5, 20/55, 15–50) | contract, displayed as *unapproved and suppressed* | no numeric band is rendered; only the disclaimer |
| Old formula | engine test `computes a higher value than the retired simplified model…` | no |
| Old i18n band strings | deleted from the dictionary | no |
| Old adapter `deriveDataQuality` | deleted | no |

## 3. R6.1 clauses touched by this build

| Clause family | Implementation |
| --- | --- |
| SPEC-R6.1-1 layers | schema → pipeline → engine → schema → descriptive → envelope |
| SPEC-R6.1-2 input contract/states/determinism/debounce | `TOOL_057_FIELD_CONTRACT`, `TOOL_057_DEBOUNCE_MS = 120`, state machine |
| SPEC-R6.1-3 5-in-12 / CORE-5 / slider / header | own 12 boxes, CORE `[2,3,7,9,12]`, no slider, no local header buttons |
| SPEC-R6.1-4 AI capability contract | `TOOL_057_CAPABILITY` CAN/CANNOT/SOURCES/WHY/COST/STOP/RESTORE, no AI used |
| SPEC-R6.1-5.5 safety/claims | `TOOL_057_CLAIMS`, NOT_AVAILABLE clinical marker, referral copy pending |
| SPEC-R6.1-6.6/6.7 sliders/tooltips | not applicable (no sliders, no custom tooltips) |
| SPEC-R6.1-7 charts | not applicable (KPI-only) |
| SPEC-R6.1-15 accessibility | aria-describedby/invalid, LTR numbers in RTL, keyboard export |

## 4. Verdict

All 15 recorded deviations have a concrete, tested disposition; 12 are fully closed and 3 are closed *within the permitted scope* (no persistence, no clinical range, no AI). None is silently dropped.
