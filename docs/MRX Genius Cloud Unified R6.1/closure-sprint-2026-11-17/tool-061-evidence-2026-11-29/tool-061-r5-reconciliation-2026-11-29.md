# Tool 061 — R5 Reconciliation and Scope Decision

- **Date:** 2026-11-29
- **Tool:** mrx.tool.061-hair-loss-tracker
- **R0 baseline:** tool-061-r0-forensic-baseline-2026-11-29.md
- **Mode:** Reconciliation before edits
- **Result:** Scope narrowed to descriptive arithmetic only. No clinical model.

## 1. What the original sources actually require

The tool-specific record comes from the R5 dossier and the catalog, not from a
Tool 061 section in PROMPT.md, SPEC.md or ACCEPTANCE_CRITERIA.md.

| Source | What it says | What it does not provide |
|---|---|---|
| Catalog row | "DHT-linked hair-loss trend tracking" | No DHT input, assay, formula, unit or source |
| R5 inputs | norwood_stage 1..7; weekly_shed_counts 3..12; on_5ari; weeks_since_start | No measurement protocol, no population, no validated threshold |
| R5 outputs | avg_weekly_shed; trend_band; stage_band; warnings | No source for any band or referral rule |
| R5 formula status | **NOT RUN** | No independent validation |
| R5 proposals | P1–P10 | Explicitly proposals; optional unless adopted |
| Forensic audit | PARTIAL, 0 E3+ rows | No E4, no GENIUS, no pipeline |
| Governing R6.1 docs | Universal contracts and safety gates | No Tool 061 clinical pack |

**Conclusion:** the only defensible function is arithmetic description of
user-entered weekly counts. The "DHT-linked" catalog phrase is unsupported and
must not drive a DHT estimate, diagnosis or treatment claim.

## 2. Original requirement crosswalk

Status vocabulary: PRESERVE / REBUILD / RETIRE / NOT_AVAILABLE / NOT_REQUIRED.

| # | Original element | Disposition | R6.1 treatment | Reason |
|---:|---|---|---|---|
| O-01 | toolId, slug, route, category, tier, order | PRESERVE | No identity change | Registry/catalog agree |
| O-02 | "DHT-linked" purpose | NOT_AVAILABLE | Reword to self-reported shed tracking; DHT analysis marked NOT_AVAILABLE | No DHT field or approved assay/model |
| O-03 | norwood_stage 1..7 | PRESERVE AS RECORD | Optional self-reported select; no band, no interpretation | User can record their own stage; platform must not classify |
| O-04 | weekly_shed_counts 3..12, 0..500 | REBUILD | Strict integer array; no defaults; comma/newline entry | Preserve the original input, remove fabricated history |
| O-05 | on_5ari | RETIRE | Removed from input and output | It only generated drug advice; no validated interpretation |
| O-06 | weeks_since_start | RETIRE | Removed | It never affected the engine and is redundant with entry count |
| O-07 | avg_weekly_shed | PRESERVE | Arithmetic mean, one decimal | Deterministic and traceable |
| O-08 | trend_band | RETIRE | Removed; reported direction only (increase/decrease/unchanged) | <50/<=100/>100 has no source |
| O-09 | stage_band | RETIRE | Removed; stage interpretation NOT_AVAILABLE | Norwood banding is clinical classification |
| O-10 | warnings | RETIRE | Removed; static limitations instead | Referral/drug warnings were unsourced |
| O-11 | i18n JSON | REBUILD | Full EN/AR state, error, result, safety and GENIUS copy | Legacy has 10 keys only |
| O-12 | Zod schema | REBUILD | Strict, no z.any(), no defaults | Canonical guard requirement |
| O-13 | adapter/envelope | REBUILD | Strict pipeline, confidence null, no reference range | Remove fabricated quality/range |
| O-14 | engine | REBUILD | Descriptive arithmetic only | No bands, prediction or drug warnings |
| O-15 | tests | REBUILD | Arithmetic, boundaries, negative runtime, UI, GENIUS, i18n | Old tests assert unsafe behavior |
| O-16 | persistence / auto-draft | REMOVE | No storage; History NOT_AVAILABLE | W18 not approved; health data must not persist |
| O-17 | dashboard save | REMOVE | No commit action | Same W18 boundary |
| O-18 | AI context | REMOVE | No AI transfer, no AI context panel | No consent/provider approval |
| O-19 | GENIUS-12 / CORE-5 | ADD | Twelve boxes, CORE-5 = 2,3,7,9,12 | R6.1 mandate |
| O-20 | pipeline/contract | ADD | Field contract, evaluator, claims, CSV, guarded pipeline | R6.1 mandate |
| O-21 | photos / image density | NOT_REQUIRED | Not added | No original requirement; ordinary photos cannot support density |
| O-22 | unit conversion | NOT_REQUIRED | Counts/week only | No convertible physical unit |
| O-23 | export | ADD | Local CSV of entered values and arithmetic | No network, no persistence |
| O-24 | feedback/rating | ADD LOCAL ONLY | Session-only rating; no submission | GENIUS-12 box; no backend |
| O-25 | cross-tool | ADD LINKS ONLY | Manual links to 062 and 065; no transfer | Safe related navigation |

## 3. R5 proposal reconciliation

| Proposal | R5 state | R6.1 decision | Evidence / blocker |
|---|---|---|---|
| P1 formula evidence copilot | NOT IMPLEMENTED | **BLOCKED** for clinical constants; arithmetic definition only (E1) | No approved clinical source pack |
| P2 boundary/unit coach | NOT IMPLEMENTED | **ADOPT** | Strict parser + localized field errors |
| P3 result narrative | PARTIAL | **ADOPT deterministic** | Every sentence anchored to input/result |
| P4 what-if on Norwood | NOT IMPLEMENTED | **SUPERSEDED** | Stage has no arithmetic effect by design; what-if applies to one count |
| P5 status panel vs range | NOT IMPLEMENTED | **BLOCKED / NOT_AVAILABLE** | No validated reference range |
| P6 measurement-aware stage | PARTIAL | **NOT_APPLICABLE** | Counts are unitless per week; stage is a label |
| P7 bilingual/RTL contract | PARTIAL | **ADOPT** | Full EN/AR + RTL test |
| P8 visual summary | NOT IMPLEMENTED | **ADOPT AS TABLE** | Accessible table; chart could imply a trend model |
| P9 grounded AI explainer | NOT IMPLEMENTED | **BLOCKED** | No AI activation; not required |
| P10 cross-tool handoff | NOT IMPLEMENTED | **LINKS ONLY** | Manual re-entry, no field transfer |

## 4. Scope decision

### Allowed

- Session-local entry of 3–12 integer weekly shed counts (0–500 each).
- Optional self-reported Norwood stage (1–7 or "not sure").
- Arithmetic: count, mean, min, max, last-minus-first change, direction.
- A transparent what-if replacing the latest count; average delta.
- A sensitivity statement: one count unit changes the mean by 1/n.
- Local CSV export and manual cross-tool links.

### Explicitly unavailable

- Diagnosis, cause, prognosis or future hair-loss prediction.
- Norwood banding, severity classification or referral thresholds.
- Hair-density estimation from photos; no photos are accepted.
- DHT measurement or inference; no DHT input exists.
- 5-ARI effects, drug advice, doses, cycles or protocols.
- Treatment success or comparative efficacy.
- Clinical reference range, confidence score or data-quality inference.
- Persistent history, drafts, dashboard save, sync, cloud storage or AI.

## 5. Measurement and privacy boundary

- Counts are **self-reported**, not instrumented. Washing, combing, styling,
  season and counting effort can change them; the tool states this.
- No photo, camera, file upload or image storage.
- No localStorage/sessionStorage/cookie/draft for health values.
- No network request; export is a local Blob download.
- History box is NOT_AVAILABLE under W18; refresh clears all entries.

## 6. R5 verdict

**RECONCILED.** The original input and arithmetic core are preserved; every
unsupported clinical, drug, prediction, photo and persistence feature is
retired or marked NOT_AVAILABLE. The denominator and PASS claims will be fixed
in the Atomic Ledger, not inferred from this document.
