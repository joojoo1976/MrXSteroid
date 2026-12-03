# Tool 076 — Original R6.1 Crosswalk

**Baseline:** `dfef7933e3524aad93a1bfafdb2331dc0ff678a1`  
**Scope status:** **BLOCKED** — B37 prerequisite not satisfied.  
**Purpose:** preserve the original acceptance surface instead of silently shrinking Tool 076 to the parts that can pass.

No requirement is removed, converted to N/A, or marked PASS because a shared test passed. Implementation requirements remain applicable even though they are blocked.

| ID | Original requirement | Source | Current status | Evidence / reason |
|---|---|---|---|---|
| C01 | Preserve stable tool ID, slug, category and canonical routes | R6.1 identity | **PASS (E2 baseline)** | Registry/catalog/legacy routes observed unchanged; read-only |
| C02 | Start EMPTY with no patient-like defaults | Directive §6 | **BLOCKED** | Legacy defaults HCT 44, TP 7.0, hydration adequate; no edit authorized |
| C03 | Remove auto-draft, load/save/clear draft and Bio-Dashboard persistence | Directive §6 | **BLOCKED** | Legacy component imports and calls all of them |
| C04 | Remove AI context containing health observations | Directive §6 | **BLOCKED** | Legacy builds AI context with a fake 1970 timestamp |
| C05 | No local health-data persistence, DB, Supabase, RLS, migration or cloud sync | Directive §6 | **BLOCKED** | Legacy persistence remains |
| C06 | Remove fake 1970 timestamp | Directive §6 | **BLOCKED** | Legacy hard-codes `1970-01-01T00:00:00.000Z` |
| C07 | Strict input schema with units and bounds | Directive §7 | **BLOCKED** | Legacy input schema exists but new contract not authorized |
| C08 | Strict result schema; no `z.any()` for findings/provenance | Directive §7 | **BLOCKED** | Legacy output uses `z.any()` |
| C09 | Deterministic engine that echoes observations and does not estimate viscosity | Directive §§3–5 | **BLOCKED** | Legacy emits synthetic cP, score and bands |
| C10 | Remove relative viscosity score 0–100 | Directive §5 | **BLOCKED** | Legacy score remains |
| C11 | Remove normal/borderline/elevated/critical bands | Directive §5 | **BLOCKED** | Legacy bands remain |
| C12 | Remove synthetic cP estimate | Directive §5 | **BLOCKED** | Legacy `estimated_viscosity_cp` remains |
| C13 | Remove arbitrary protein and hydration corrections | Directive §5 | **BLOCKED** | Legacy corrections remain |
| C14 | Remove androgen-derived thrombotic warning | Directive §5 | **BLOCKED** | Legacy warning remains |
| C15 | Remove uncalibrated confidence and fixed 3.5–4.5 cP reference range | Directive §5 | **BLOCKED** | Legacy confidence/range remain |
| C16 | `clinical_assessment = NOT_AVAILABLE`; `reference_range = null`; `confidence = null`; `dataQuality = not_assessed` | Directive §5 | **BLOCKED** | Not implemented |
| C17 | Guarded pipeline: strict input → validated → deterministic engine → full result validation → descriptive validation → canonical ToolOutput | Directive §7 | **BLOCKED** | No pipeline file exists |
| C18 | Every failure returns `{ ok: false, error }`; no raw engine passthrough | Directive §7 | **BLOCKED** | Current adapter is a direct passthrough |
| C19 | Five UI states EMPTY/PARTIAL/INVALID/FULL/DEGRADED | Directive §8 | **BLOCKED** | Current UI has no state contract |
| C20 | GENIUS-12 with CORE-5 `[2,3,7,9,12]`; no shared-shell duplication | Directive §8 | **BLOCKED** | No GENIUS renderer |
| C21 | EN/AR, RTL/LTR, accessibility and 390/1440 px verification | Directive §8 | **BLOCKED** | Legacy has 13/13 keys but no new evidence |
| C22 | CSV only local, explicit user request | Directive §6 | **BLOCKED** | Legacy has no CSV |
| C23 | Tests: schema, result, units, provenance, states, score rejection, synthetic-output rejection, pipeline, privacy, CSV, i18n, RTL, GENIUS, regression, P-03, TS, lint, build, routes, browser | Directive §10 | **BLOCKED** | No implementation; baseline 25 shared/legacy tests do not satisfy these |
| C24 | Dedicated atomic ledger with its own denominator | Directive §10 | **PASS (E3 process)** | `tool-076-atomic-ledger.md` |
| C25 | Dedicated evidence directory with R0, R5, crosswalk, register, ledger, reports, SHA and verification | Directive §11 | **PASS (E3 process)** | This package |
| C26 | E4 clinical review | R6.1 gates | **BLOCKED** | No qualified reviewer |
| C27 | E5 deployed preview / independent validation | R6.1 gates | **BLOCKED / NOT RUN** | No authorized preview or deployment |
| C28 | D-C4 approved source/legal pack | R6.1 gates | **BLOCKED** | No owner-approved pack |
| C29 | D-CLIN model/clinical sign-off | R6.1 gates | **BLOCKED** | No sign-off |
| C30 | Owner acceptance and release | R6.1 gates | **PENDING** | No acceptance; NOT RELEASED |

## Batch-gate note

The original R6.1 crosswalk does not authorize bypassing the R5 batch sequence. The user directive expressly requires Batch 36 acceptance before Tool 076 implementation. That prerequisite is unsatisfied. Therefore C02–C23 are **BLOCKED**, not “not applicable.”

## What this crosswalk does not do

- It does not claim the legacy tool satisfies C01–C30.
- It does not replace implementation with documentation.
- It does not count the 25 baseline tests as acceptance.
- It does not claim 100%.
