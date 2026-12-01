# Tool 064 — independent atomic ledger (2026-11-30)

Scope: R6.1 cycle for `mrx.tool.064-sperm-production-optimizer`.
This ledger is independent of 056–063; their denominators and scores are not reused.

- Total rows: **90**
- Valid N/A: **3** (H-06 image/upload, H-07 session/cloud, H-08 unit conversion)
- Applicable: **87**
- PASS: **81**
- PASS_WITH_GAP: **1**
- BLOCKED: **4**
- PENDING_OWNER: **1**
- Completion (PASS + PASS_WITH_GAP): **100 × 82 / 87 = 94.25%**
- 100% claimed: **NO**

Completion is E3-local only. E4, E5, Owner Acceptance and Release are not implied by this percentage.

| ID | Category | Requirement | Status | Evidence |
|---|---|---|---|---|
| A-01 | Identity | canonical toolId | PASS | registry.ts + source-sha |
| A-02 | Identity | English title | PASS | registry.ts + browser |
| A-03 | Identity | Arabic title | PASS | registry.ts + AR browser |
| A-04 | Identity | slug | PASS | registry.ts |
| A-05 | Identity | category reproductive-wellbeing | PASS | registry.ts + route probe |
| A-06 | Identity | canonical EN href | PASS | route probe 200 |
| A-07 | Identity | canonical AR href | PASS | route probe 200 |
| A-08 | Identity | legacy flat redirect | PASS | route probe 308 |
| B-01 | Input | blank-first month field | PASS | UI EMPTY test |
| B-02 | Input | no personal default | PASS | empty draft + browser |
| B-03 | Input | strict schema rejects age/HCG/training | PASS | schema tests |
| B-04 | Input | two-decimal precision | PASS | parser + UI tests |
| B-05 | Input | zero boundary preserved | PASS | engine + schema tests |
| B-06 | Input | 36-month boundary | PASS | engine + schema tests |
| B-07 | Input | negative and above-36 rejected | PASS | parser/schema tests |
| B-08 | Input | Arabic-Indic digits | PASS | parser + AR UI test |
| B-09 | Input | no empty-to-zero coercion | PASS | EMPTY + PARTIAL tests |
| B-10 | Input | optional sleep is context only | PASS | engine + UI + copy |
| C-01 | Engine | echo entered months | PASS | engine test |
| C-02 | Engine | weeks = months x 4.345 | PASS | engine test |
| C-03 | Engine | one-decimal week rounding | PASS | 6 -> 26.1 |
| C-04 | Engine | floor twelve-week blocks | PASS | engine tests |
| C-05 | Engine | weeks into current block | PASS | engine tests |
| C-06 | Engine | rounding rollover handled | PASS | engine implementation |
| C-07 | Engine | 36-month maximum | PASS | engine max test |
| C-08 | Engine | no clinical coefficients | PASS | source + engine test |
| D-01 | Contract | strict result schema | PASS | schema test |
| D-02 | Contract | clinical assessment NOT_AVAILABLE | PASS | pipeline test |
| D-03 | Contract | recovery score null | PASS | schema + pipeline |
| D-04 | Contract | fertility status NOT_AVAILABLE | PASS | schema + browser |
| D-05 | Contract | spermatogenesis stage NOT_AVAILABLE | PASS | schema + UI |
| D-06 | Contract | HCG effect NOT_AVAILABLE | PASS | schema + UI |
| D-07 | Contract | age effect NOT_AVAILABLE | PASS | schema + UI |
| D-08 | Contract | sleep effect NOT_AVAILABLE | PASS | schema + UI |
| D-09 | Contract | training effect NOT_AVAILABLE | PASS | schema + UI |
| D-10 | Contract | prediction and recommendation NOT_AVAILABLE | PASS | schema + UI |
| D-11 | Contract | reference/confidence/dataQuality + 16 claims | PASS | schema + contract + browser |
| D-12 | Safety | approved spermatogenesis/fertility model | BLOCKED | D-CLIN: no approved model; explicit N/A only |
| E-01 | UI | EMPTY state | PASS | UI + browser |
| E-02 | UI | PARTIAL state | PASS | UI + browser |
| E-03 | UI | INVALID state | PASS | UI + browser |
| E-04 | UI | FULL state | PASS | UI + browser |
| E-05 | UI | DEGRADED forced test | PASS | degraded test |
| E-06 | UI | localized errors | PASS | EN/AR UI tests |
| E-07 | UI | RTL page and LTR numeric field | PASS | UI + browser |
| E-08 | UI | no storage reads/writes | PASS | storage spy + browser |
| F-01 | GENIUS | exactly 12 boxes | PASS | UI + browser |
| F-02 | GENIUS | CORE box 2 | PASS | data-core c1 |
| F-03 | GENIUS | CORE box 3 | PASS | data-core c2 |
| F-04 | GENIUS | CORE box 7 | PASS | data-core c3 |
| F-05 | GENIUS | CORE box 9 | PASS | data-core c4 |
| F-06 | GENIUS | CORE box 12 | PASS | data-core c5 |
| F-07 | GENIUS | KPI box | PASS | entered months |
| F-08 | GENIUS | descriptive what-if | PASS | browser 52.1 / 4 |
| F-09 | GENIUS | sensitivity note | PASS | calendar-only copy |
| F-10 | GENIUS | cross-tool manual links | PASS | contract + browser hrefs |
| F-11 | GENIUS | export gated | PASS | UI + browser disabled/enabled |
| F-12 | GENIUS | DEGRADED reachable in production browser | PASS_WITH_GAP | forced jsdom only; not naturally triggerable |
| G-01 | i18n | EN keys complete | PASS | i18n JSON + browser |
| G-02 | i18n | AR keys complete | PASS | 111/111 parity |
| G-03 | i18n | no undefined text | PASS | browser 14/14 |
| G-04 | i18n | aria labels and roles | PASS | UI tests |
| G-05 | i18n | numeric input dir=ltr | PASS | source + browser |
| G-06 | i18n | AR/EN headings | PASS | header + browser |
| H-01 | Privacy | no localStorage/session write | PASS | storage spy |
| H-02 | Privacy | no auto-draft | PASS | source scan |
| H-03 | Privacy | no dashboard snapshot | PASS | source scan |
| H-04 | Privacy | no DB/API health request | PASS | browser network |
| H-05 | Privacy | no AI provider call | PASS | AI suppression + browser |
| H-06 | Privacy | image/camera/upload | N/A | not part of 064 scope |
| H-07 | Privacy | session/cloud transfer | N/A | not part of 064 scope |
| H-08 | Privacy | user unit-system conversion | N/A | fixed months/weeks arithmetic; no unit selector |
| I-01 | Evidence | engine tests | PASS | 7 tests |
| I-02 | Evidence | schema tests | PASS | 10 tests |
| I-03 | Evidence | contract tests | PASS | 13 tests |
| I-04 | Evidence | pipeline tests | PASS | 5 tests |
| I-05 | Evidence | UI tests | PASS | 8 + 1 degraded |
| I-06 | Evidence | shared integration tests | PASS | adapter/header/manifest/AI |
| I-07 | Evidence | TypeScript clean | PASS | tsc exit 0 |
| I-08 | Evidence | scoped ESLint clean | PASS | 0 errors / 0 warnings |
| I-09 | Evidence | production build | PASS | build log + Build ID |
| I-10 | Evidence | D-C4 / D-C5 governance | BLOCKED | cross-tool/data governance decision open |
| J-01 | Owner | owner acceptance | PENDING_OWNER | not recorded |
| J-02 | Release | release decision | BLOCKED | NOT RELEASED |
| J-03 | Release | E4 deployment | BLOCKED | no approved deployment |
| J-04 | Evidence | evidence package completeness | PASS | this package |
| J-05 | Evidence | SHA256SUMS verification | PASS | SHA256SUMS.verify.log |
| J-06 | Evidence | 056-063 preservation | PASS | historical check |
| J-07 | Evidence | git isolation | PASS | 20 files; shared hunks isolated |
| J-08 | Evidence | residual risk documented | PASS | safety report |

## Blockers

| ID | Gate | Why blocked |
|---|---|---|
| D-12 | D-CLIN | No approved spermatogenesis, fertility or recovery model. 064 must stay descriptive; clinical fields are N/A. |
| I-10 | D-C4 / D-C5 | Cross-tool and data-governance decisions are not approved. |
| J-02 | Release | No release decision; status remains NOT RELEASED. |
| J-03 | E4 | No approved deployment; E5 is not run. |
| J-01 | Owner | Owner acceptance not recorded; PENDING_OWNER, not PASS. |

## Interpretation

The 82 passing rows cover identity, strict input, descriptive arithmetic, null clinical invariants, five UI states, 12 GENIUS boxes, CORE-5, EN/AR, privacy, tests, typecheck, lint, build and browser evidence. They do **not** prove a clinical model, deployment, release or owner approval.
