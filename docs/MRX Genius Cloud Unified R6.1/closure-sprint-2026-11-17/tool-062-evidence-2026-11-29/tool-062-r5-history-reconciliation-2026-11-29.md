# Tool 062 — R5 History Reconciliation and Requirement Crosswalk

- **Date:** 2026-11-29
- **Scope:** Reconcile the legacy Tool062 implementation, the 2026-11-20 audit, and the R6.1 standard before writing any new contract.
- **Rule applied:** a value present in the old engine is **not** an approved clinical model. Existence is not evidence.

## 1. Sources consumed

| Source | What it establishes | Limitation |
|---|---|---|
| `TOOL-062-R6.1-FORENSIC-AUDIT.md` (2026-11-20, HEAD `37f047a4`) | Identity, source inventory, 31 audit criteria, historical PARTIAL decision | Historical HEAD; no E3+ requirement proof |
| `lib/tools/engines/tool-062-prostate-health-manager.ts` | Legacy age ceilings, 0.75 rise warning, three bands | No source pack or clinical approval |
| `lib/tools/schemas/tool-062-prostate-health-manager.ts` | Legacy input/result shape; non-strict; `z.any()` envelope | Not a strict contract |
| `lib/tools/adapters/tool-062-prostate-health-manager.ts` | Legacy confidence `0.85/0.75`, range `0–2.5`, findings | Fabricated confidence/range |
| `components/tools/tool-062-prostate-health-manager.tsx` | Defaults 55/3.0, auto-draft, dashboard save, 1970 timestamp | Violates safe product scope |
| `lib/tools/r6/tool-061-hair-loss-tracker-*` | Current guarded-pattern benchmark (strict input, descriptive result, pipeline, 12 boxes) | Engineering pattern only; no clinical transfer |
| `SMARTTOOLS-R6.1-COMPLIANCE-MATRIX.csv` | 31 Tool062 audit criteria | Static source checks; E2 at most |
| `PROMPT.md`, `SPEC.md`, `ACCEPTANCE_CRITERIA.md`, `R6.1-CLOSURE-LAYER.md` | Governing R6.1 rules | No Tool062-specific clinical model |
| Repository search | No Tool062 R5 plan, R5 audit, clinical source pack, W18 approval or owner acceptance exists | Absence is recorded, not filled by assumption |

## 2. Original → historical → R6.1 crosswalk

| ID | Original / legacy requirement | Historical decision | R6.1 requirement | Current implementation | Evidence | Gap / decision |
|---|---|---|---|---|---|---|
| R5-062-01 | Age-specific PSA ceilings `<40 2.0, 40–49 2.5, 50–59 3.5, 60–69 4.5, ≥70 6.5` | Legacy engine and tests treated them as educational reference ceilings | Any clinical threshold needs a source, population, assay and D-CLIN approval | Present in engine | Source validation report | **Retired**; no approved model |
| R5-062-02 | Annual PSA rise `>0.75 ng/mL` triggers a warning | Legacy tests called it “rapid rise” | PSA velocity must not become a stand-alone decision rule | Present in engine | AUA/SUO 2023 statement 9; Carter 1992 origin | **Retired** as a decision rule; no annual velocity calculation |
| R5-062-03 | Bands `age-normal / above-age-ceiling / notably-elevated` | Legacy result and UI colors | No unapproved individual classification | Present in engine/UI | Audit; source validation | **Retired**; no band field |
| R5-062-04 | Current PSA in ng/mL | Accepted | Preserve user value and unit | Present | Engine/schema | **Keep**, with technical bounds and no clinical label |
| R5-062-05 | Previous PSA “1 year ago” and delta | Accepted, called 1-year rise | Only arithmetic difference; no rate without a verified interval | Present | Engine | **Replace** with `previous_psa` and absolute difference; no “annual” claim |
| R5-062-06 | Age 30–90 input | Accepted and used to choose a ceiling | Age alone must not interpret PSA | Present | Audit | **Remove from calculation**; no age field in the safe surface |
| R5-062-07 | Automatic warnings | Legacy warning list | Warnings need approved wording; otherwise show limits, not warnings | Present | Audit | **Replace** with static limitations and `NOT_AVAILABLE` clinical fields |
| R5-062-08 | Confidence 0.85 / 0.75 | Legacy adapter | Confidence must be calibrated or null | Present | Audit | **Remove**; `confidence = null` |
| R5-062-09 | Reference range 0–2.5 | Legacy adapter | No invented reference range | Present | Audit | **Remove**; `reference_range = null` |
| R5-062-10 | Defaults age 55 / PSA 3.0 | Legacy component | Empty first; empty is not zero | Present | Audit | **Remove**; blank draft |
| R5-062-11 | Auto-draft, load/save/clear draft, Bio-Dashboard | Legacy component | No persistence without W18 | Present | Audit | **Remove**; no draft/storage calls |
| R5-062-12 | Fixed `1970-01-01` timestamp | Legacy component | No fake time | Present | Audit | **Remove**; actual calculation timestamp |
| R5-062-13 | `buildAiContext` object | Legacy component | No health-value AI transfer | Imported but not sent | Audit/code | **Remove**; no AI context |
| R5-062-14 | GENIUS-12 / CORE-5 | Missing | Own 12 boxes, CORE 2/3/7/9/12 | Missing | Audit | **Implement** |
| R5-062-15 | Guarded pipeline | Missing | Input → engine → result → descriptive → envelope | Missing | Audit | **Implement** |
| R5-062-16 | Strict schemas | `z.any()`, non-strict | Strict input/result/provenance/output; reject malformed | Legacy | Audit | **Rebuild** |
| R5-062-17 | Old golden tests | Age ceilings/bands asserted | Tests must prove the new safe behavior, not the retired model | 3 tests | Baseline run | **Retire expectations**; add new tests and a retirement record |
| R5-062-18 | EN/AR 9 keys | Minimal | Full state/field/limit/GENIUS parity | Minimal | Audit | **Expand** |
| R5-062-19 | Canonical/legacy routes | Present | Preserve identity and redirect | Present | R0 | **Preserve** |
| R5-062-20 | Audit status PARTIAL | Recorded 2026-11-20 | New cycle must not inherit PASS | PARTIAL | Audit | **Supersede only with new evidence**, not by declaration |
| R5-062-21 | History / rating | Not approved | W18 gates persistence and rating | None | W18 | **N/A for implementation**; box stays `NOT_AVAILABLE` |
| R5-062-22 | D-C4 / D-C5 / D-CLIN | Open | No clinical claim without approval | None | Gates | **BLOCKED/PENDING_OWNER**, visible |

## 3. Final scope decision

The only implementable model that survives the crosswalk is **descriptive arithmetic over user-entered PSA values**:

- current PSA (required);
- optional previous PSA;
- absolute difference and percent difference when the previous value is greater than zero;
- direction of the arithmetic difference;
- explicit statement that assay, lab, clinical context, age, prostate volume and symptoms are not assessed;
- no age ceiling, band, risk, screening interval, referral, biopsy, imaging, drug, diagnosis, prediction, velocity or reference range.

This is a scope reduction, not a claim that the arithmetic is clinically meaningful. The reduced scope is the honest maximum supportable without D-C4/D-C5/D-CLIN.

## 4. Denominator implication

The ledger must retain the retired-model and clinical gates as rows. They are not converted to `N/A` merely because the feature was removed:

- retired model rows become `PASS` only where the safe replacement is implemented and tested;
- D-C4/D-C5/D-CLIN remain `BLOCKED/PENDING_OWNER`;
- W18 history remains `N/A` with a real reason;
- no 056–061 denominator or percentage is reused.
