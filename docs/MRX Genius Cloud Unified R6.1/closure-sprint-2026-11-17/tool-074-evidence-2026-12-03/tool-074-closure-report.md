# Tool 074 — Final Closure Report

**Tool:** `mrx.tool.074-blood-pressure-tracker`  
**Baseline:** `d0e64696e9921bfc46d6460ad44aaea3c46607cb` (tree `8317c667308894e0c39ce7488e0321d62a7a0a28`)  
**Source commit:** `5d85f8f2886afe1b6249c13b98fe684b6f56519b` (tree `8e3be12f308edb6b0a86ea8312838354f0453132`)  
**Evidence tier:** **E3-local**  
**Release status:** **NOT RELEASED**  
**Owner acceptance:** **PENDING**  
**Ledger:** **65 PASS / 1 FAIL_BASELINE / 4 BLOCKED / 1 PENDING = 71 rows; 91.55%.** `PASS_WITH_GAP = 0`.

## 1. Delivered scope

Tool 074 now records **one** adult brachial reading and returns:

- an AHA/ACC 2025 reference category (Normal, Elevated, Stage 1, Stage 2, above 180/120 severe range);
- mean arterial pressure as arithmetic;
- pulse pressure as arithmetic;
- explicit `NOT_AVAILABLE` for diagnosis, clinical assessment and emergency determination;
- a local 16-row CSV.

It does **not** diagnose, determine an emergency from a number, recommend medication, predict risk, project a trend, persist a reading, rate the tool, or send health data to an AI provider.

## 2. Code and tests delivered together

Source and tests are in the same source commit; the evidence commit follows this report.

| Area | Delivered |
| --- | --- |
| Schema | strict input/observation/result/output; 70–240 / 40–150; `heart_rate_bpm` removed; N/A literals; 8 suppressed claims |
| Engine | five AHA categories; MAP; PP; no extra formula |
| Contract | empty draft; 8 claims; manual links; 16-row CSV |
| Pipeline | `Strict Input -> Validated Input -> Engine -> Full Result Validation -> Descriptive Validation -> Canonical ToolOutput`; failures `{ ok:false, error }` |
| Adapter | compatibility wrapper only |
| UI | EMPTY start, no defaults, two fields, five states, severe guidance, local CSV, AHA link |
| GENIUS | 12 fixed boxes; CORE-5 at 2,3,7,9,12 |
| i18n | 98 EN / 98 AR identical keys; RTL/LTR |
| Shared shell | Tool 074 exempted from duplicate R6 GENIUS/AI surfaces |
| Privacy | no DB, Supabase, RLS, migration, storage, draft, Bio-Dashboard, history, rating or AI transfer |

## 3. Verification results

| Verification | Result |
| --- | --- |
| Focused suite | **96/96 PASS** across 11 files |
| TypeScript | exit 0 |
| Scoped ESLint | exit 0, 0 errors, 0 warnings |
| Production build | compiled successfully, exit 0 |
| Routes | **5/5** (canonical EN/AR 200; legacy EN/AR 308; Tool 075 200) |
| Browser matrix | **51/51** checks, 13 scenarios, 0 console errors, 0 health requests |
| Responsive | 390 and 1440, EN and AR, no horizontal overflow |
| Full repository | 7,417 passed / 46 failed / 5 skipped; **0 Tool 074 failures**; failures are a subset of the recorded baseline |
| Regression delta | no new failure; one baseline security failure resolved; one load-sensitive baseline test (P-03) passed standalone and in rerun |

The full-repository row is **FAIL_BASELINE**, not PASS. The repository is not fully green. A local build cannot convert that fact into a release claim.

## 4. Clinical and safety position

- Source: AHA/ACC 2025 guideline summary and AHA “When To Call 911 About High Blood Pressure”, reviewed 2026-10-25 and cited in `docs/SMARTTOOLS_TOOL_074_BP_TRACKER_SOURCES.md`.
- Severe: **above** 180 systolic or **above** 120 diastolic. Exactly 180/120 is Stage 2.
- Severe guidance: wait at least one minute and repeat; contact a clinician if it remains high; call local emergency services if serious symptoms are present.
- The tool never asserts an emergency from the numbers alone and does not assess symptoms.
- One reading is insufficient for a diagnosis; the category is a reference label.
- MAP and PP are arithmetic, not treatment targets, perfusion measures or diagnoses.
- Eight unsupported claims are recorded as suppressed (E0, source null) and are not rendered as facts.

## 5. What remains open

| Gate | State | Consequence |
| --- | --- | --- |
| E4 independent clinical review / D-CLIN / D-C5 | **BLOCKED** | No clinical sign-off; referral wording not independently approved |
| E5 deployed preview / production observation | **BLOCKED** | No production network or deployment proof |
| D-C4 legal/source pack | **BLOCKED** | Sources cited, but no legal/source-pack approval |
| W18 History/Rating | **PENDING** | Both surfaces remain absent |
| Owner release acceptance | **BLOCKED** | No acceptance record |

D-CLIN, D-C4, D-C5 `and` D-W18 all remain **OPEN**. No production, database, RLS or migration action was taken.

## 6. Owner conditions

- Reports were not moved without code: every claim maps to a source file and a test or browser check.
- Code was not moved without tests and evidence: source commit and evidence commit are separate; the evidence pack includes R0, R1, R2, R3, R4, R5, R6, R7 and R8.
- No earlier history was deleted, rewritten, squashed, rebased, reset or force-pushed. The branch is a normal commit on top of the baseline.
- The engine’s nature, equations and medical ranges were inspected from sources before implementation; no formula was assumed.
- No 100% claim is made. The measured result is **91.55% E3-local**, with explicit blockers.

## 7. Artifact map

- R0: `tool-074-r0-crosswalk-2026-12-03.md`, `tool-074-r0-hashes.json`, `artifacts/tool-074-r0-source/`
- R1: `tool-074-atomic-ledger.md`, `.csv`, `-summary.json`
- R2: `tool-074-r2-contract-pipeline.md`
- R3: `tool-074-r3-engine.md`
- R4: `tool-074-r4-ui.md`
- R5: `tool-074-r5-crosswalk.md`
- R6: `tool-074-r6-genius.md`
- R7: `tool-074-privacy-boundary.md`, `tool-074-claims-suppression.md`, `tool-074-release-gates.md`
- R8: `tool-074-test-matrix.md`, `tool-074-browser-verification.md`, `tool-074-regression-diff.md`, `logs/`, `artifacts/`, `screenshots/`, `downloads/`
- Impact: `tool-074-change-impact-matrix.md`
- Design: `tool-074-design-decisions.md`
- i18n: `tool-074-i18n-parity.md`
- Source manifest: `tool-074-source-manifest.json`
- Checksums: `SHA256SUMS`
- Merge: `tool-074-merge-verification.md` (added after the normal merge)

## 8. Merge record

PR #16 was merged normally into `main` as merge commit `7f5c1ca76b406f59f268a428812f16cf5541ad18` (parents `d0e64696` + `c08382a5`). The pre-merge tree passed 96/96 focused tests and `tsc --noEmit`. Full details and check status are in `tool-074-merge-verification.md`. Merging is not a release; E4/E5 remain blocked.

**Verdict:** Tool 074 is complete at **E3-local** with **91.55% PASS**, and is **not released**. E4/E5, D-C4, D-CLIN, D-C5, D-W18 and owner acceptance remain open.
