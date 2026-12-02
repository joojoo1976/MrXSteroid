# Tool 072 — Atomic Ledger

| Field | Value |
|---|---|
| Tool | `mrx.tool.072-systemic-inflammation-calculator` |
| Baseline | `1c48fe57f5084a9df45de736f8f09eb8b56c69de` |
| Evidence date | 2026-12-02 |
| Total rows | **70** |
| PASS(E3+) numerator | **62** |
| Applicable E3 atomic requirements | **62** |
| Blocked / not-run release gates | **8** |
| Verified completion | **88.57%** (62 / 70) |
| Unverified completion | 11.43% (8 / 70) |
| Release | **NOT RELEASED** |

## Denominator rule

The ledger has 70 rows: 62 E3-verifiable atomic requirements plus 8 programme gates. No row is deleted, no row is converted from `BLOCKED` to `N/A`, no `PENDING` becomes `PASS`, and `PASS_WITH_GAP` is not used as a numerator. Only `PASS(E3)` counts. The 8 gate rows remain in the denominator so the completion figure does not overstate the release position.

## Summary by group

| Group | Rows | PASS(E3) |
|---|---:|---:|
| A | 10 | 10 |
| B | 10 | 10 |
| C | 8 | 8 |
| D | 6 | 6 |
| E | 6 | 6 |
| F | 4 | 4 |
| G | 5 | 5 |
| H | 6 | 6 |
| I | 3 | 3 |
| J | 4 | 4 |
| K | 8 | 0 |

## Rows

| ID | Group | Requirement | Status | Evidence |
|---|---|---|---|---|
| A01 | A | Strict input schema with no `z.any()` | PASS(E3) | `lib/tools/schemas/tool-072…test.ts` |
| A02 | A | Unknown keys rejected | PASS(E3) | schema test |
| A03 | A | hs-CRP has no default | PASS(E3) | schema + component test |
| A04 | A | Waist form bounds 60–150 enforced | PASS(E3) | schema test |
| A05 | A | Sleep form bounds 3–12 enforced | PASS(E3) | schema test |
| A06 | A | hs-CRP form bounds 0.1–30 enforced | PASS(E3) | schema test |
| A07 | A | One-decimal precision enforced | PASS(E3) | contract + component test |
| A08 | A | Tri-state booleans accepted; unanswered preserved | PASS(E3) | contract test |
| A09 | A | Empty draft contains no values | PASS(E3) | contract + component test |
| A10 | A | Arabic digits normalised without inventing a value | PASS(E3) | contract test |
| B01 | B | Engine performs no arithmetic | PASS(E3) | engine test + privacy test |
| B02 | B | Waist echoed exactly (85) | PASS(E3) | engine test |
| B03 | B | Sleep echoed exactly (7.5) | PASS(E3) | engine test |
| B04 | B | Booleans echoed exactly | PASS(E3) | engine test |
| B05 | B | Untested hs-CRP becomes `null`, never 0 | PASS(E3) | engine + pipeline test |
| B06 | B | Record ID `systemic-inflammation-observation-record-v1` | PASS(E3) | engine test |
| B07 | B | No clamping of any entry | PASS(E3) | schema + component test |
| B08 | B | Deterministic repeat run | PASS(E3) | engine test |
| B09 | B | Engine does not mutate input | PASS(E3) | pipeline test |
| B10 | B | `calculateSystemicInflammation` alias retained for compatibility without scoring | PASS(E3) | engine test |
| C01 | C | Stage order input→observation→descriptive→envelope→output | PASS(E3) | pipeline test |
| C02 | C | Invalid input returns `{ ok: false }` | PASS(E3) | pipeline test |
| C03 | C | Observation parse failure returns `{ ok: false }` | PASS(E3) | pipeline test |
| C04 | C | `isToolOutput` envelope guard enforced | PASS(E3) | pipeline source + test |
| C05 | C | Output schema re-validated before return | PASS(E3) | pipeline test |
| C06 | C | Invalid timestamp fails closed; no raw result leaks | PASS(E3) | pipeline test |
| C07 | C | Ten key findings in fixed order | PASS(E3) | pipeline test |
| C08 | C | Canonical `toolId` and `toolSlug` | PASS(E3) | pipeline test |
| D01 | D | Adapter is a thin wrapper over the pipeline | PASS(E3) | adapter test + privacy test |
| D02 | D | 071–075 batch expects `NOT_AVAILABLE` score | PASS(E3) | `tool-071-075-batch.test.ts` |
| D03 | D | Batch provenance unit is `observation` | PASS(E3) | `tool-071-075-batch.test.ts` |
| D04 | D | Batch key finding renamed to `INFLAMMATION_RISK_SCORE` | PASS(E3) | `tool-071-075-batch.test.ts` |
| D05 | D | No second calculation path in the adapter | PASS(E3) | privacy test |
| D06 | D | Provenance labels the tool an observation record | PASS(E3) | pipeline test |
| E01 | E | EMPTY on first render with no defaults | PASS(E3) | component test |
| E02 | E | PARTIAL after one entry with no record | PASS(E3) | component test |
| E03 | E | INVALID with localised error | PASS(E3) | component test |
| E04 | E | FULL with the four required entries | PASS(E3) | component test |
| E05 | E | Six clinical outputs `NOT_AVAILABLE`; reference/confidence N/A | PASS(E3) | component + browser |
| E06 | E | Twelve GENIUS boxes in fixed order and five CORE boxes | PASS(E3) | component + browser |
| F01 | F | Out-of-range entry rejected without clamping | PASS(E3) | component + browser |
| F02 | F | Over-precise entry rejected | PASS(E3) | component + browser |
| F03 | F | Retired score input rejected | PASS(E3) | pipeline test |
| F04 | F | Repository-wide suite is NOT claimed as green | PASS(E3) | scope statement |
| G01 | G | No `fetch` with health values in UI, engine or adapter | PASS(E3) | privacy test + browser network |
| G02 | G | No local/session storage or IndexedDB | PASS(E3) | privacy test + component spy |
| G03 | G | No Supabase client or write | PASS(E3) | privacy test |
| G04 | G | No auto-draft or bio-dashboard write | PASS(E3) | privacy test |
| G05 | G | No AI explainer on this route | PASS(E3) | `SmartToolsAIExperience.test.tsx` + browser |
| H01 | H | EN/AR key parity 141/141 | PASS(E3) | i18n test + parity JSON |
| H02 | H | All field label and help keys present | PASS(E3) | i18n test |
| H03 | H | Placeholder and range keys for every numeric field | PASS(E3) | i18n test |
| H04 | H | Subtitle and clinical body state that no score is produced | PASS(E3) | i18n test |
| H05 | H | GENIUS-12 labels, N/A reasons and three cross links | PASS(E3) | i18n test |
| H06 | H | Arabic title preserved | PASS(E3) | i18n test + header preference test |
| I01 | I | Canonical route returns 200 in EN and AR | PASS(E3) | `logs/tool-072-route-check.json` |
| I02 | I | Legacy route returns 308 to the canonical route | PASS(E3) | route check |
| I03 | I | Unknown slug returns 404 | PASS(E3) | route check |
| J01 | J | TypeScript `--noEmit` clean | PASS(E3) | `logs/tool-072-typecheck.log` |
| J02 | J | Scoped ESLint: 0 errors | PASS(E3) | `logs/tool-072-eslint.log` |
| J03 | J | `next build` success | PASS(E3) | `logs/tool-072-build.log` |
| J04 | J | Browser EN/AR desktop and mobile checks | PASS(E3) | `artifacts/tool-072-browser-matrix.json` (59/59) |
| K01 | K | Independent specialist clinical review | BLOCKED | D-CLIN open; no sign-off |
| K02 | K | Approved source pack for any inflammation model | BLOCKED | D-C4 open |
| K03 | K | Production/preview E4 deployment evidence | NOT_RUN | No deploy authorised |
| K04 | K | E5 independent audit | NOT_RUN | Not performed |
| K05 | K | Owner acceptance | PENDING | Not requested in this cycle |
| K06 | K | Release | NOT_RUN | NOT RELEASED |
| K07 | K | History / rating under W18 | BLOCKED | D-W18 open |
| K08 | K | Approved referral wording (D-C5) | BLOCKED | D-C5 open |

## Executed evidence

| Check | Result |
|---|---|
| Focused Tool 072 suite | 8 files, **62/62** tests PASS |
| Affected regression | 9 files, **113/113** tests PASS |
| TypeScript | `EXIT_CODE=0` |
| Scoped ESLint | `EXIT_CODE=0` |
| `next build` | exit 0; 505 static pages; Tool 072 route generated |
| Routes | EN 200, AR 200, legacy 308, unknown 404 |
| Browser | 16 scenarios, **59/59** checks PASS, 0 console exceptions |

## Separate gates (not counted as PASS)

- **E4 production/preview:** NOT RUN. Local browser is not production E4.
- **E5 independent audit:** NOT RUN.
- **Owner acceptance:** PENDING.
- **Release:** NOT RELEASED.
- **D-CLIN, D-C4, D-C5, D-W18:** OPEN/BLOCKED as listed.

No full-repository suite is claimed. The repository-wide run was not performed.
