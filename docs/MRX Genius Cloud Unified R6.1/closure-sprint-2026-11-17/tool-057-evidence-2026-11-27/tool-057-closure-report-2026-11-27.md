# Tool 057 — Free Testosterone Manager — R6.1 Closure Report

- **Tool ID:** `mrx.tool.057-free-testosterone-manager`
- **Slug:** `tool-057-free-testosterone-manager`
- **Routes:** `/smarttools/hormonal-health/tool-057-free-testosterone-manager` · `/ar/smarttools/hormonal-health/tool-057-free-testosterone-manager`
- **Cycle date:** 2026-11-27
- **Baseline:** Tool 039 engineering reference; Tool 054 preserved; Tool 055 57/77 (74.03 % E3); Tool 056 56/76 (73.68 % E3, NOT_RELEASED).
- **Working tree:** branch `main`; R0 HEAD `898551a3bfb52753e490eb1575cf77074609cbf3`; during the cycle an external workstream committed `3d95be79` (checkout regions / route plan links) and the tree moved to 421 dirty entries (301 untracked, 120 modified, 0 staged, 0 deleted). No commit, push, merge, rebase, reset, clean or checkout was performed by this cycle.

## 1. Final numbers

| Metric | Value |
| --- | --- |
| Atomic clauses inventoried | 123 |
| Not applicable (with recorded reason) | 45 |
| **Applicable denominator** | **78** |
| PASS (E3, fully delivered) | **74** |
| PASS_WITH_GAP (fallback delivered, feature gated) | 3 |
| PENDING_OWNER | 1 |
| **PASS / Applicable** | **74 / 78 = 94.87 %** |
| Including the three gated fallbacks | 77 / 78 = 98.72 % |
| Evidence level achieved | E3 (local runtime + tests + production build) |
| E4 | NOT ACHIEVED |

The denominator is proposed at 78 and is **not owner-approved**; it is recorded, not asserted as final. The three `PASS_WITH_GAP` rows are excluded from the numerator on purpose: a NOT_AVAILABLE box that satisfies the honesty rule does not deliver the underlying feature.

## 2. What was delivered

### R2 — Mathematics

- Published equation (Vermeulen 1999 / Ho 2006): `N = 0.5217·A + 1`, `FT = 2T / (x + √(x² + 4NT))`, `x = N + S − T`.
- One molar mass `288.42` drives `ng/dL → nmol/L` (`0.034671659…`) and `nmol/L → pg/mL` (`288.42`); albumin `g/dL × 10 = g/L`; the bound term carries the required `+1`.
- Golden case 500 ng/dL, SHBG 30 nmol/L, albumin 4.2 g/dL → **0.38956085 nmol/L = 112.35714 pg/mL = 2.2471428 %**, displayed 112.4 / 2.25.
- The retired model produced 93.1 pg/mL / 1.9 %; the materiality gap is **19.3 pg/mL / 0.347 percentage points** and is documented as a corrected defect, not hidden.
- 448-case grid equivalence at `1e-12`; 10 out-of-domain rejections; no Date, random, storage or network in the engine.

### R3 — Strict contracts and pipeline

- `strict` Zod input; literal result fields; descriptive contract with `unit:'pg/mL'`, `clinical_assessment:'NOT_AVAILABLE'`, `reference_range:null`; canonical `ToolOutput` envelope validated by `isToolOutput`.
- No `z.any()`, no free-T cap, no unscoped unit guess; all three fields are precision numeric inputs, so no slider exists by design.

### R4/R5 — Surface

- Twelve boxes, CORE-5 compact `[2,3,7,9,12]`, provenance badges `engine` / `static` / `not_available`; honesty boxes 6, 9, 11 never disappear.
- EMPTY / PARTIAL / INVALID / FULL in the browser; DEGRADED in jsdom; 120 ms debounce; no persistence (`data-r6-persistence="none"`).
- What-if scenario 700 ng/dL → 167 pg/mL (+54.7), CSV export (RFC 4180), bilingual 141 keys/locale, RTL with LTR numerics, 390 px with zero in-tool overflow.
- R5 proposals: **7 implemented** (P1, P2, P3, P4, P6, P7, P10), **2 declined with reason** (P5 needs D-CLIN; P8 would fake a trend), **1 deferred** (P9 AI).

### R7 — Verification

| Check | Result |
| --- | --- |
| Focused 057 + shared batch | **79/79 PASS** (8 files) |
| `lib/tools/r6` | **1034/1034 PASS** (116 files; 056 baseline 994 + 40 new) |
| `components/tools` | **920/920 PASS** (135 files; 056 baseline 896 + 24 new) |
| `tsc --noEmit` | **0 errors** |
| `next build` | **PASS** (compiled 4.4 min, types valid, route table emitted) |
| Scoped ESLint | **0 errors** |
| Wide sweep (`tests/unit` included) | 4258/4274; the 16 failures are unrelated and pre-existing (see test log) |

## 3. Gates

| Gate | State | Consequence |
| --- | --- | --- |
| D-C4 (sources) | **PENDING** | bibliographic verification of the equation is asserted from the published reference, not independently re-verified; sources box says so |
| D-CLIN (clinical) | **PENDING** | no reference range, no band, no diagnosis; `clinical_assessment = NOT_AVAILABLE` |
| W18 (persistence) | **NOT APPROVED** | history and rating boxes are NOT_AVAILABLE; no save path exists |
| D-P03 (shared negative-coverage file) | **PASS** | file untouched (SHA `a755a7d3…` before and after) |
| Owner acceptance | **PENDING** | `ACC-R6.1-4.a` is PENDING_OWNER; this report does not self-approve |
| E4 | **NOT MET** | no live URL, no Deployment ID, no production-served browser evidence |

## 4. Deviations carried from R0

The fifteen R0 deviations (D-057-01 … D-057-15) are recorded in `forensic-before-2026-11-27.md`. The material ones and their disposition:

| ID | Deviation | Disposition |
| --- | --- | --- |
| D-057-01 | retired formula gave 93.1 pg/mL / 1.9 % | replaced by the published equation; gap documented |
| D-057-02 | no constants register | created and versioned (`FREE_T_CONSTANTS_V1`) |
| D-057-03 | schema allowed untyped shape | strict Zod, no `any` |
| D-057-04 | no strict result contract | descriptive + envelope contracts added |
| D-057-05 | no CORE-5/GENIUS surface | 12 boxes + CORE-5 compact |
| D-057-06 | clinical claims implied | 8 claims suppressed with PENDING_SPECIALIST_APPROVAL |
| D-057-07 | no bilingual proof | 141 keys/locale, AR/RTL browser proof |
| D-057-08 | no 390 px proof | measured, zero in-tool overflow |
| D-057-09 | no what-if | implemented from the same engine |
| D-057-10 | no export | CSV export |
| D-057-11 | no related-tool safety | manual hand-off with freshness rule |
| D-057-12 | no evidence ladder labelling | E3 declared, E4 refused |
| D-057-13 | shared test footprint unrecorded | shared-impact document |
| D-057-14 | denominator undefined | 123-clause ledger |
| D-057-15 | release status ambiguous | NOT_RELEASED stated |

## 5. What 100 % would still require

1. **Owner approval of the denominator** (78) — without it the percentage is provisional.
2. **W18 approval** to deliver history and rating instead of NOT_AVAILABLE boxes (+2 rows).
3. **D-CLIN approval** to add a sourced reference range and a status panel (P5) (+1 row), and to clear the clinical wording gate.
4. **D-C4 bibliographic verification** before any source claim becomes E4-grade.
5. **E4 release evidence**: authorized deployment, live URL, Deployment ID, matching Source SHA, browser capture on the deployment, owner sign-off.

Until those exist, the honest result is **94.87 % E3, CYCLE EXECUTED, NOT RELEASED**.

## 6. Deliverables

All files are additive under `docs/MRX Genius Cloud Unified R6.1/closure-sprint-2026-11-17/tool-057-evidence-2026-11-27/`; the manifest lists every artifact with its SHA-256.

## 7. Final decision

- **CYCLE:** EXECUTED (R0 → R8).
- **RESULT:** 74/78 = **94.87 % PASS (E3)**; 3 PASS_WITH_GAP; 1 PENDING_OWNER; 45 NOT_APPLICABLE with reasons.
- **RELEASE:** **NOT_RELEASED**. E3 is not a release, and no E4 evidence exists.
- **IDENTITY:** unchanged.
- **054/055/056:** untouched; their recorded results stand.
