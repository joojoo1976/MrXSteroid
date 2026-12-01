# Tool 065 — Atomic acceptance ledger (R6.1)

**Tool:** `mrx.tool.065-aromatase-conversion-calculator`
**Branch:** `feat/tool-065-aromatase-conversion`
**Source commit:** `9ff01064a7e93b2f635a0e7d9afc08598499c14e`
**Baseline:** `f4d1a105bbc6633e371ac1016e171868cf2b9f6a`
**Date:** 2026-12-01

## Denominator (independent of results)

The ledger is fixed before scoring at **90 atomic rows** in ten categories:

| Category | Rows |
|---|---:|
| Identity | 8 |
| Input | 10 |
| Engine | 8 |
| Contract / safety | 12 |
| UI | 8 |
| GENIUS-12 | 12 |
| i18n | 6 |
| Privacy | 8 |
| Evidence / quality | 10 |
| Governance | 8 |
| **Total** | **90** |

## Result

| Status | Count |
|---|---:|
| PASS | 81 |
| PASS_WITH_GAP | 1 |
| BLOCKED | 4 |
| PENDING_OWNER | 1 |
| N/A | 3 |
| **Total** | **90** |

- Applicable rows: **87** (90 minus 3 explicit out-of-scope N/A rows)
- Credit: **82** (81 PASS + 1 PASS_WITH_GAP)
- E3-local score: **82 / 87 = 94.25%**
- The 3 N/A rows are excluded from the denominator and are not counted as PASS.
- BLOCKED and PENDING_OWNER are not counted as PASS.

## External gates (not included in the 94.25%)

- **E4:** BLOCKED — no independent reproduction or deployment evidence.
- **E5:** NOT RUN — no production release.
- **D-CLIN:** BLOCKED — no approved aromatization/E2 source pack.
- **D-C4 / D-C5:** BLOCKED — governance decisions open.
- **Owner acceptance:** PENDING_OWNER.
- **Release:** NOT RELEASED.

**This is not 100%, not E4, not E5, not accepted and not released.**

## Rows

| ID | Category | Requirement | Status | Evidence |
|---|---|---|---|---|
| A-01 | Identity | canonical toolId | PASS | catalog + source-sha |
| A-02 | Identity | English title | PASS | catalog + EN browser |
| A-03 | Identity | Arabic title | PASS | catalog + AR browser |
| A-04 | Identity | slug | PASS | catalog |
| A-05 | Identity | category pharmacokinetics | PASS | catalog + route probe |
| A-06 | Identity | canonical EN href | PASS | route probe 200 |
| A-07 | Identity | canonical AR href | PASS | route probe 200 |
| A-08 | Identity | legacy flat redirect | PASS | route probe 308 |
| B-01 | Input | blank-first dose field | PASS | UI EMPTY test + browser |
| B-02 | Input | no personal default | PASS | empty draft + browser |
| B-03 | Input | strict schema rejects body-fat/AI/age/E2 | PASS | schema tests |
| B-04 | Input | two-decimal precision | PASS | parser + UI tests |
| B-05 | Input | minimum dose 1 mg preserved | PASS | engine + schema tests |
| B-06 | Input | maximum dose 500 mg | PASS | engine + schema tests |
| B-07 | Input | frequency 0.5-14 enforced | PASS | parser + schema tests |
| B-08 | Input | Arabic-Indic digits | PASS | parser + AR UI test |
| B-09 | Input | no empty-to-zero coercion | PASS | EMPTY + PARTIAL tests |
| B-10 | Input | no body-fat or inhibitor field | PASS | schema strict + UI copy |
| C-01 | Engine | echo entered dose and frequency | PASS | engine test |
| C-02 | Engine | weekly = dose x doses/week | PASS | engine test |
| C-03 | Engine | one-decimal weekly rounding | PASS | 37.5 x 2.5 = 93.8 |
| C-04 | Engine | daily = weekly / 7 | PASS | engine tests |
| C-05 | Engine | one-decimal daily rounding | PASS | 600 -> 85.7 |
| C-06 | Engine | weekly maximum 7000 mg | PASS | engine max test |
| C-07 | Engine | daily maximum 1000 mg | PASS | engine max test |
| C-08 | Engine | no clinical coefficients | PASS | source + constants_id none |
| D-01 | Contract | strict descriptive result schema | PASS | schema test |
| D-02 | Contract | clinical assessment NOT_AVAILABLE | PASS | schema + pipeline + browser |
| D-03 | Contract | E2 estimate null | PASS | schema + browser |
| D-04 | Contract | aromatization rate NOT_AVAILABLE | PASS | schema + browser |
| D-05 | Contract | E2 band NOT_AVAILABLE | PASS | schema + browser |
| D-06 | Contract | aromatase-inhibitor effect NOT_AVAILABLE | PASS | schema + UI |
| D-07 | Contract | body-fat effect NOT_AVAILABLE | PASS | schema + UI |
| D-08 | Contract | individual prediction NOT_AVAILABLE | PASS | schema + UI |
| D-09 | Contract | recommendation NOT_AVAILABLE | PASS | schema + UI |
| D-10 | Contract | reference range null + confidence null | PASS | schema + pipeline + browser |
| D-11 | Contract | 16 suppressed claims + not_assessed data quality | PASS | contract + schema + browser |
| D-12 | Safety | approved aromatization/E2 model | BLOCKED | D-CLIN: no approved model; explicit N/A only |
| E-01 | UI | EMPTY state | PASS | UI + browser |
| E-02 | UI | PARTIAL state | PASS | UI + browser |
| E-03 | UI | INVALID state | PASS | UI + browser |
| E-04 | UI | FULL state | PASS | UI + browser |
| E-05 | UI | DEGRADED forced test | PASS | degraded test |
| E-06 | UI | localized errors | PASS | EN/AR UI tests |
| E-07 | UI | RTL page and LTR numeric fields | PASS | UI + browser |
| E-08 | UI | no storage reads/writes | PASS | storage spy + browser |
| F-01 | GENIUS | exactly 12 boxes | PASS | UI + browser |
| F-02 | GENIUS | CORE box 2 | PASS | data-core c1 |
| F-03 | GENIUS | CORE box 3 | PASS | data-core c2 |
| F-04 | GENIUS | CORE box 7 | PASS | data-core c3 |
| F-05 | GENIUS | CORE box 9 | PASS | data-core c4 |
| F-06 | GENIUS | CORE box 12 | PASS | data-core c5 |
| F-07 | GENIUS | KPI box | PASS | entered dose x frequency |
| F-08 | GENIUS | descriptive what-if | PASS | browser 700 -> 100 |
| F-09 | GENIUS | sensitivity arithmetic note | PASS | one extra administration copy |
| F-10 | GENIUS | cross-tool manual links | PASS | 060 + 066 hrefs in browser |
| F-11 | GENIUS | export gated | PASS | UI + browser disabled/enabled |
| F-12 | GENIUS | DEGRADED reachable in production browser | PASS_WITH_GAP | forced jsdom only; not naturally triggerable |
| G-01 | i18n | EN keys complete | PASS | 111/111 JSON + browser |
| G-02 | i18n | AR keys complete | PASS | 111/111 parity |
| G-03 | i18n | no undefined text | PASS | browser 14/14 |
| G-04 | i18n | aria labels and roles | PASS | UI tests |
| G-05 | i18n | numeric input dir=ltr | PASS | source + browser |
| G-06 | i18n | AR/EN headings | PASS | header + browser |
| H-01 | Privacy | no localStorage/session health write | PASS | storage spy + browser |
| H-02 | Privacy | no auto-draft | PASS | source scan |
| H-03 | Privacy | no dashboard snapshot | PASS | source scan |
| H-04 | Privacy | no DB/API health request | PASS | browser 54 requests |
| H-05 | Privacy | no AI provider call | PASS | AI suppression + browser |
| H-06 | Privacy | image/camera/upload | N/A | not part of 065 scope |
| H-07 | Privacy | session/cloud transfer | N/A | not part of 065 scope |
| H-08 | Privacy | user unit-system conversion | N/A | fixed mg/week arithmetic; output does not vary by unit system |
| I-01 | Evidence | engine tests | PASS | 7 tests |
| I-02 | Evidence | schema tests | PASS | 10 tests |
| I-03 | Evidence | contract tests | PASS | 13 tests |
| I-04 | Evidence | pipeline tests | PASS | 5 tests |
| I-05 | Evidence | UI tests | PASS | 9 + 1 degraded |
| I-06 | Evidence | shared integration tests | PASS | adapter/header/manifest/AI/batch |
| I-07 | Evidence | TypeScript clean | PASS | tsc exit 0 |
| I-08 | Evidence | scoped ESLint clean | PASS | 0 errors / 0 warnings |
| I-09 | Evidence | production build | PASS | build log + 505/505 pages |
| I-10 | Evidence | D-C4 / D-C5 governance | BLOCKED | cross-tool/data governance decision open |
| J-01 | Owner | owner acceptance | PENDING_OWNER | not recorded |
| J-02 | Release | release decision | BLOCKED | NOT RELEASED |
| J-03 | Release | E4 deployment | BLOCKED | no approved deployment |
| J-04 | Evidence | evidence package completeness | PASS | this package |
| J-05 | Evidence | SHA256SUMS verification | PASS | SHA256SUMS.verify.log |
| J-06 | Evidence | 056-064 preservation | PASS | historical-056-064-check.json |
| J-07 | Evidence | git isolation | PASS | 20 files; 6 shared hunks isolated |
| J-08 | Evidence | residual risk documented | PASS | safety model assessment |
