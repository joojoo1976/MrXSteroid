# Tool 073 — Atomic Ledger

Denominator: **71**  
PASS: **65**  
FAIL_BASELINE: **1**  
PENDING: **1**  
BLOCKED: **4**  
PASS_WITH_GAP: **0**  
Pass rate: **91.55%**  
Status: **NOT RELEASED** (E3-local)

| # | Area | Check | Expected | Actual | Status |
| ---: | --- | --- | --- | --- | --- |
| 1 | discovery | R0 baseline hashes for 12 files | all captured | 12/12 captured | PASS |
| 2 | discovery | byte copies of 7 primary legacy files | 7 byte-identical | 7/7 byte-identical | PASS |
| 3 | discovery | legacy engine source inspected | inspected | weight table and defaults recorded | PASS |
| 4 | discovery | legacy schema source inspected | inspected | z.any and non-strict result recorded | PASS |
| 5 | discovery | legacy UI source inspected | inspected | defaults and auto-draft recorded | PASS |
| 6 | discovery | legacy adapter source inspected | inspected | raw pass-through recorded | PASS |
| 7 | discovery | legacy i18n inspected | inspected | 14 keys and fabricated range recorded | PASS |
| 8 | discovery | legacy route inspected | inspected | 308 flat redirect retained | PASS |
| 9 | discovery | shared touchpoints inspected | inspected | catalog, manifest and AI shell identified | PASS |
| 10 | discovery | crosswalk F1-F11 complete | 11/11 findings | 11/11 recorded with P1-P10 verdicts | PASS |
| 11 | requirements | legacy 0-100 score retired | not returned | NOT_AVAILABLE | PASS |
| 12 | requirements | compromised/moderate/robust bands retired | not returned | NOT_AVAILABLE | PASS |
| 13 | requirements | vitamin D context retired | not derived | NOT_AVAILABLE | PASS |
| 14 | requirements | targeted priorities retired | not derived | NOT_AVAILABLE | PASS |
| 15 | requirements | clinical warnings retired | not derived | NOT_AVAILABLE | PASS |
| 16 | requirements | clinical assessment retired | not derived | NOT_AVAILABLE | PASS |
| 17 | requirements | defaults removed | no defaults | all draft fields blank/unanswered | PASS |
| 18 | requirements | EMPTY is not zero | no result | no result, no score | PASS |
| 19 | requirements | untested vitamin D is null | null | null / NOT_PROVIDED | PASS |
| 20 | requirements | confidence suppressed | null | null / NOT_ASSESSED | PASS |
| 21 | requirements | reference range suppressed | null | null / NOT_AVAILABLE | PASS |
| 22 | requirements | data quality not asserted | not_assessed | not_assessed | PASS |
| 23 | strictness | strict input schema | rejects unknown/retired keys | rejects | PASS |
| 24 | strictness | strict observation schema | exact echo only | passes | PASS |
| 25 | strictness | strict result schema | literal N/A | passes | PASS |
| 26 | strictness | no runtime z.any | 0 occurrences | 0 | PASS |
| 27 | strictness | no engine arithmetic | no Math/score | 0 | PASS |
| 28 | strictness | exact input echo | all five entries | all five identical | PASS |
| 29 | strictness | no network send | 0 | 0 | PASS |
| 30 | strictness | no storage | 0 | 0 | PASS |
| 31 | strictness | no auto-draft or Bio-Dashboard | 0 | 0 | PASS |
| 32 | strictness | no AI explainer | 0 | 0 | PASS |
| 33 | pipeline | stage 1 strict input | validated | runs | PASS |
| 34 | pipeline | stage 2 validated input | typed input | runs | PASS |
| 35 | pipeline | stage 3 deterministic engine | exact echo | runs | PASS |
| 36 | pipeline | stage 4 full result validation | schema parse | passes | PASS |
| 37 | pipeline | stage 5 descriptive validation | N/A literal | passes | PASS |
| 38 | pipeline | stage 6 canonical ToolOutput | ToolOutput envelope | produced | PASS |
| 39 | pipeline | failure envelope | {ok:false,error} | returned | PASS |
| 40 | pipeline | no raw engine pass-through | 0 | 0 | PASS |
| 41 | ui | EMPTY state | blank, no result | PASS | PASS |
| 42 | ui | PARTIAL state | record incomplete | PASS | PASS |
| 43 | ui | INVALID state | localized error | PASS | PASS |
| 44 | ui | FULL state | exact record | PASS | PASS |
| 45 | ui | DEGRADED mapping | derived state | PASS | PASS |
| 46 | ui | Arabic RTL | dir=rtl | PASS | PASS |
| 47 | ui | export only when FULL | disabled then enabled | PASS | PASS |
| 48 | ui | 12 GENIUS boxes + CORE-5 | 12/5 | 12/5 | PASS |
| 49 | tests | schema tests | 11 pass | 11/11 | PASS |
| 50 | tests | engine tests | 7 pass | 7/7 | PASS |
| 51 | tests | contract tests | 11 pass | 11/11 | PASS |
| 52 | tests | pipeline tests | 10 pass | 10/10 | PASS |
| 53 | tests | i18n tests | 5 pass | 5/5 | PASS |
| 54 | tests | privacy tests | 5 pass | 5/5 | PASS |
| 55 | tests | UI tests | 10 pass | 10/10 | PASS |
| 56 | verification | focused suite | 86/86 | 86/86 | PASS |
| 57 | verification | typecheck | exit 0 | exit 0 | PASS |
| 58 | verification | scoped ESLint | exit 0 | exit 0 | PASS |
| 59 | verification | production build | exit 0 | exit 0 | PASS |
| 60 | verification | route matrix | 5/5 | 5/5 | PASS |
| 61 | verification | browser matrix | 59/59 | 59/59 | PASS |
| 62 | verification | console and sensitive network | 0/0/0 | 0/0/0 | PASS |
| 63 | verification | scoped compatibility plus canonical catalog | 312/312 | 312/312 | PASS |
| 64 | verification | stale SmartTools catalog-count assertions | 0 failures | 0 failures: 268 implemented + 0 planned = 268 | PASS |
| 65 | verification | full repository suite | 0 failures | 7372 pass / 47 fail / 5 skip; no full-repo green claimed | FAIL_BASELINE |
| 66 | external | E3-local evidence | available | source, tests, build, routes, browser | PASS |
| 67 | external | E4 independent clinical review | reviewed | not run | BLOCKED |
| 68 | external | E5 clinical validation / outcome study | validated | not run | BLOCKED |
| 69 | external | Owner acceptance | accepted | PENDING | PENDING |
| 70 | external | D-CLIN / D-C4 / D-C5 / D-W18 | closed | OPEN | BLOCKED |
| 71 | external | deploy / DB / migration / RLS / Supabase | authorized and executed | NOT RUN | BLOCKED |

No row was removed and no denominator was reduced. `PASS_WITH_GAP` is zero and would not be counted in the numerator.
