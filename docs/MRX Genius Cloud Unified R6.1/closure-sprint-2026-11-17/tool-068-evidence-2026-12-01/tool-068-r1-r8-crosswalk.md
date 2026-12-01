# Tool 068 — R1 to R8 crosswalk

## Denominator

- Applicable atomic requirements: 60.
- Locally executable/verifiable: 60.
- PASS: 60.
- PASS_WITH_GAP: 0.
- BLOCKED/PENDING_OWNER inside the local 60: 0.
- Strict score: 60/60 = 100.00% of applicable atomic requirements at E3-local.
- E4 hosted runtime, E5 release and owner acceptance are declared separately and are not converted into local PASS.

## R1 — Identity and routes (4/4)

| ID | Requirement | Evidence | Status |
|---|---|---|---|
| R1-01 | Exact tool ID, slug, category, title, version | source-manifest.json; catalog | PASS |
| R1-02 | Catalog order 840, icon Heart, free access | smartToolsCatalog7.ts | PASS |
| R1-03 | EN hierarchical 200; flat legacy 308 | route-probe.json | PASS |
| R1-04 | AR hierarchical 200, lang=ar, RTL | route-probe.json; browser | PASS |

The AR flat legacy path also returns 308, but the shared legacy prefix drops /ar and lands on the EN hierarchical route. The supported AR route is the hierarchical AR URL; this is recorded as a site-shell limitation, not a 068 clinical claim.

## R2 — Architecture (7/7)

| ID | Requirement | Evidence | Status |
|---|---|---|---|
| R2-01 | Strict input schema rejects unknown/malformed fields | schema tests 8/8 | PASS |
| R2-02 | Validation precedes the observation engine | pipeline tests | PASS |
| R2-03 | Engine only records self-reported observations | engine tests 8/8 | PASS |
| R2-04 | Observation schema strict, seven fields plus record id | schema tests | PASS |
| R2-05 | Full result schema strict | schema tests | PASS |
| R2-06 | N/A extension is literal with reasons | pipeline test | PASS |
| R2-07 | Canonical ToolOutput validated; adapter thin | pipeline + batch tests | PASS |

Flow: Strict Input -> Validated Input -> Descriptive Engine -> Full Result Validation -> Descriptive Validation -> Canonical ToolOutput.

## R3 — States (4/4)

| ID | Requirement | Evidence | Status |
|---|---|---|---|
| R3-01 | EMPTY with no default answers and no result | UI + browser empty | PASS |
| R3-02 | PARTIAL until all seven fields are complete | UI + browser partial | PASS |
| R3-03 | INVALID shows a localized field alert | UI + browser invalid | PASS |
| R3-04 | READY maps to FULL, or DEGRADED when guarded output fails | UI + degraded tests | PASS |

## R4 — Descriptive content (14/14)

| ID | Requirement | Evidence | Status |
|---|---|---|---|
| R4-01 | Tenderness or itching | data-r6-tenderness | PASS |
| R4-02 | Palpable lump | data-r6-lump | PASS |
| R4-03 | Optional size only with a reported lump | schema + UI tests | PASS |
| R4-04 | Integer duration in form bound 0-520 weeks | contract/UI tests | PASS |
| R4-05 | Visible enlargement | data-r6-visible | PASS |
| R4-06 | Reported milky discharge | data-r6-galactorrhea | PASS |
| R4-07 | Known prolactin-related condition | data-r6-prolactin | PASS |
| R4-08 | No tissue stage | tissue_stage NOT_AVAILABLE | PASS |
| R4-09 | No fibrosis status | fibrosis_status NOT_AVAILABLE | PASS |
| R4-10 | No escalation or clinical warnings | both NOT_AVAILABLE | PASS |
| R4-11 | No clinical assessment | clinical_assessment NOT_AVAILABLE | PASS |
| R4-12 | Null reference range and confidence | reference null; confidence null | PASS |
| R4-13 | No recommendation or individual prediction | both NOT_AVAILABLE | PASS |
| R4-14 | No score, grade or derived clinical value | schema/engine/static scan | PASS |

## R5 — GENIUS-12 (2/2)

| ID | Requirement | Evidence | Status |
|---|---|---|---|
| R5-01 | Twelve boxes in fixed order | 12 data-r6-box nodes | PASS |
| R5-02 | CORE-5 = 2,3,7,9,12; unavailable boxes explicit | genius crosswalk | PASS |

## R6 — Claims and evidence (12/12)

| ID | Requirement | Evidence | Status |
|---|---|---|---|
| R6-01 | 17 E0 suppressed claims | safety-claims.md | PASS |
| R6-02 | 2 cm claim suppressed | C-068-01/02 | PASS |
| R6-03 | 12-week claim suppressed | C-068-01/02 | PASS |
| R6-04 | 24-week fibrosis claim suppressed | C-068-03/05 | PASS |
| R6-05 | 8-to-24-week moderate risk suppressed | C-068-04 | PASS |
| R6-06 | Prolactin and 19-nor inference suppressed | C-068-07/12/13 | PASS |
| R6-07 | Self-report escalation suppressed | C-068-06/14 | PASS |
| R6-08 | 0.8/0.7 confidence suppressed | C-068-15 | PASS |
| R6-09 | 0-to-3 range suppressed | C-068-16 | PASS |
| R6-10 | No clinical warning or false reassurance | browser forbiddenHits=[] | PASS |
| R6-11 | One E1 self-report contract, no clinical authority | source register | PASS |
| R6-12 | E3-local only; E4/E5 not claimed | gate status | PASS |

## R7 — Privacy and persistence (7/7)

| ID | Requirement | Evidence | Status |
|---|---|---|---|
| R7-01 | No localStorage/sessionStorage reads or writes | UI test; browser | PASS |
| R7-02 | No save/load/clear draft adapter | component imports | PASS |
| R7-03 | No dashboard snapshot | no adapter call | PASS |
| R7-04 | No AI context or health transfer | suppression test | PASS |
| R7-05 | No health-value network request | browser healthNetwork=[] | PASS |
| R7-06 | No 1970 placeholder | runtime ISO only | PASS |
| R7-07 | Local CSV only | 22 lines; no URL state | PASS |

Browser storage contains six generic site-shell keys (theme, locale, currency, localization). No 068 health value is present; sessionStorage is empty.

## R8 — Integration and quality (10/10)

| ID | Requirement | Evidence | Status |
|---|---|---|---|
| R8-01 | Catalog description descriptive-only | catalog edit | PASS |
| R8-02 | Manifest exemption prevents duplicate boxes | manifest test | PASS |
| R8-03 | AI experience suppresses 068 | AI test 9/9 | PASS |
| R8-04 | Manual links to 067/069 | browser crossHrefs | PASS |
| R8-05 | EN/AR parity | 121/121, no gaps | PASS |
| R8-06 | Deterministic CSV 22 lines | contract test | PASS |
| R8-07 | Focused tests 45/45 | tests-focused.log | PASS |
| R8-08 | Shared tests 38/38 | tests-shared.log | PASS |
| R8-09 | tsc, ESLint, build | logs exit 0 | PASS |
| R8-10 | Browser matrix 20/20, zero failures | browser-evidence.json | PASS |

## Closure wording

E3-local 60/60 applicable atomic requirements PASS. E4 BLOCKED; E5 NOT RUN; owner PENDING; NOT RELEASED.
