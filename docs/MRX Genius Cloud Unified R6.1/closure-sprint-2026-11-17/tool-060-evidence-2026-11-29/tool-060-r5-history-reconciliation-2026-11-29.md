# Tool 060 — R5 History Reconciliation and Original-Requirement Crosswalk

- **Tool:** `mrx.tool.060-5-alpha-conversion-calculator`
- **Date:** 2026-11-29
- **R0 baseline:** `tool-060-r0-forensic-baseline-2026-11-29.md`
- **Mode:** read-only reconciliation before production edits.

## 1. Sources reconciled

| Source | What it establishes | Treatment |
|---|---|---|
| `lib/tools/registry.ts` line 101 | Canonical identity, category, route, version, order, tier | Binding identity |
| R6.1 `PROMPT.md`, `SPEC.md`, `ACCEPTANCE_CRITERIA.md` | R0–R8 process, evidence levels, safety, owner gates | Binding process |
| `R6.1-CLOSURE-LAYER.md` | Shared-layer rules, W18, CORE-5/GENIUS-12, release separation | Binding shared rules |
| `CHRONOLOGICAL-TASK-PIPELINE.md` | 060 follows 059; no reopening of closed tools | Binding sequence |
| `TOOL-060-R6.1-FORENSIC-AUDIT.md` | Baseline `PARTIAL`, pipeline/GENIUS missing, 0 E3 rows | Historical evidence, not acceptance |
| `R5_255_TOOL_DOSSIERS_PHARMACOKINETICS.md` | Five strengths, five gaps, ten proposals P1–P10 | Historical proposals |
| Current engine/schema/adapter/component/i18n/tests | Actual implementation at R0 | Baseline defects |
| Toscano & Horton, *J Clin Invest* 1987, “Circulating dihydrotestosterone may not reflect peripheral formation” (PMID 3584464) | Circulating DHT is not a direct readout of peripheral formation | Scientific boundary |
| Swerdloff et al., `PMC6459338`, “Dihydrotestosterone: Biochemistry, Physiology, and Clinical Implications of Elevated Blood Levels” | DHT is a paracrine hormone; blood levels require cautious interpretation | Scientific boundary |

The two publications do not supply a conversion equation. They support the
negative conclusion: a serum ratio is not a validated in-vivo conversion model.

## 2. What the original tool actually required

| Question | Determined answer |
|---|---|
| Input | One total-testosterone value in ng/dL plus a 5-ARI drug/dose choice |
| Output | A DHT estimate, a “conversion share”, a suppression percentage, a clinical band and warnings |
| Is it a ratio? | No. It multiplied testosterone by a fixed factor |
| Does it compare measured T and DHT? | No. DHT was never measured |
| Units | ng/dL for T and estimated DHT; percent for factor and suppression |
| Assay differences | Not considered |
| Assumptions | Fixed 10% baseline conversion; fixed per-drug factors; fixed 30/85 ng/dL DHT bands |
| Model limits | None stated beyond “population-level educational estimate” |
| Claimed meaning | “5-alpha conversion” and drug suppression, presented as if measured |
| Supporting evidence | No study, population, assay, uncertainty or model form identified |

**Conclusion:** the original calculation was not a conversion measurement. It
was an unsourced fixed-factor prediction. It cannot be repaired by renaming the
band or rounding differently.

## 3. Scientific decision

No approved model was found that converts a serum total-testosterone value into
an in-vivo 5-alpha-reductase conversion fraction. The following outputs therefore
remain unavailable:

- `conversion_fraction`
- `enzyme_activity`
- `tissue_conversion`
- `predicted_dht`
- `inhibitor_effect`
- `clinical_assessment`
- `reference_range`
- `risk_band`

The only permitted numeric operation is the arithmetic ratio of two **measured**
concentrations in the same unit:

```
dht_testosterone_ratio_pct = (dht_ng_dl / testosterone_ng_dl) × 100
```

This is labelled “measured DHT-to-testosterone ratio”. It is not called
conversion, enzyme activity, receptor activity or treatment response. Assay
comparability is a declared input; if it is different or unknown, the ratio is
shown with `comparability = NOT_ESTABLISHED` and no interpretation.

## 4. Original Requirement → R5 History → R6.1 Requirement → Source → Evidence → Gap

| # | Original / R5 requirement | R5 state | R6.1 decision | Current source | Evidence | Gap |
|---|---|---|---|---|---|---|
| O-01 | Stable identity `mrx.tool.060-5-alpha-conversion-calculator` | Implemented | Preserve exactly | Registry line 101 | E2 source | None |
| O-02 | Slug and EN/AR routes | Implemented | Preserve; flat route remains redirect | Registry, middleware | E2 source | E4 not run |
| O-03 | Category `pharmacokinetics`, version `1.0.0` | Implemented | Preserve | Registry | E2 source | None |
| O-04 | Input total testosterone ng/dL | Implemented | Keep as measured input, with strict bounds | Schema | E3 after tests | None |
| O-05 | Input 5-ARI drug/dose | Implemented | Retire. Drug/dose selection is not part of a descriptive ratio | R0 §3 | E0 safety | Retired |
| O-06 | Input DHT | Absent | Add measured DHT ng/dL | Schema | E3 after tests | None |
| O-07 | Assay comparability | Absent | Add explicit declaration | Schema | E3 after tests | None |
| O-08 | Primary DHT estimate from fixed factor | Implemented | Remove. `NOT_AVAILABLE` | Engine | E0 claim suppressed | Removed |
| O-09 | Conversion share percentage | Implemented | Remove as conversion. Only ratio percentage remains | Engine | E1 arithmetic | Renamed |
| O-10 | Suppression versus baseline | Implemented | Remove. No inhibitor-effect model | Engine | E0 claim suppressed | Removed |
| O-11 | Clinical band 30/85 ng/dL | Implemented | Remove. No reference range | Engine | E0 claim suppressed | Removed |
| O-12 | Warnings array | Implemented | Replace with typed limitations and reasons | Contract | E3 after tests | None |
| O-13 | Units ng/dL and percent | Implemented | Keep ng/dL only; no unit conversion | Schema/UI | E3 after tests | Other units N/A |
| O-14 | Population-level educational disclaimer | Partial | Replace with explicit model-boundary statement | UI/i18n | E3 after tests | None |
| O-15 | Strict schema | Not implemented | `.strict()` on all objects; no `z.any()` | Schema | E3 after tests | None |
| O-16 | Guarded pipeline | Missing | Schema → engine → result schema → descriptive validation → envelope | Pipeline | E3 after tests | None |
| O-17 | Five UI states | Missing | EMPTY / PARTIAL / INVALID / FULL / DEGRADED | Component | E3 after tests | None |
| O-18 | No pre-filled values | Failed | Blank initial draft | Component | E3 after tests | None |
| O-19 | No persistence | Failed | No draft, dashboard save, history or storage | Component | E3 after tests | W18 remains closed |
| O-20 | No AI | Failed (fake context) | No AI context or provider call | Component | E3 after tests | None |
| O-21 | EN/AR and RTL | Partial | Full key parity, localized units/errors | i18n | E3 after tests | None |
| O-22 | Accessibility | Failed | `<main>`, labelled regions, alerts, live result | Component | E3 after tests | Browser evidence E3-local |
| O-23 | CORE-5 [2,3,7,9,12] | Missing | Functional mapping | Genius | E3 after tests | None |
| O-24 | GENIUS-12 | Missing | Twelve boxes with explicit N/A where needed | Genius | E3 after tests | History/Rating remain N/A |
| O-25 | Cross-tool | None | Manual links only; no transfer | Contract | E3 after tests | Transfer N/A |
| O-26 | Privacy | Failed | Local-only; no DB/network/storage | Component | E3 after tests | None |
| O-27 | Tests | Defective | Independent arithmetic, boundary, negative, UI, i18n | Tests | E3 after tests | None |
| O-28 | Release | Not released | Do not claim E4 or RELEASED | Closure | E3-local | Owner/E4 pending |

## 5. R5 proposals P1–P10 disposition

| Proposal | R5 state | R6.1 disposition | Reason |
|---|---|---|---|
| P1 Formula evidence copilot | NOT_IMPLEMENTED | **NOT_APPLICABLE / SUPERSEDED** | No valid conversion model exists to document; inventing one is forbidden. Arithmetic ratio source documented instead. |
| P2 Boundary and unit coach | NOT_IMPLEMENTED | **IMPLEMENTED** | Strict bounds and localized field errors; ng/dL only. |
| P3 Result narrative | PARTIAL | **IMPLEMENTED** | Typed result and deterministic explanation anchored to the ratio and NA reasons. |
| P4 What-if scenario | NOT_IMPLEMENTED | **IMPLEMENTED (ARITHMETIC)** | DHT-only scenario recomputes the ratio; labelled scenario, not forecast. |
| P5 Current-status panel | NOT_IMPLEMENTED | **NOT_AVAILABLE** | No validated clinical range or status exists. |
| P6 Measurement-aware layer | PARTIAL | **PARTIAL** | ng/dL is explicit; no cross-unit conversion because assay/unit comparability is not established. |
| P7 Bilingual/RTL | PARTIAL | **IMPLEMENTED** | EN/AR parity, RTL, localized units and errors. |
| P8 Visual summary | NOT_IMPLEMENTED | **IMPLEMENTED AS TABLE** | Accessible values table; no chart that implies causality. |
| P9 Grounded AI explanation | NOT_IMPLEMENTED | **NOT_AVAILABLE** | No AI provider, consent or approved model; deterministic copy instead. |
| P10 Cross-tool handoff | NOT_IMPLEMENTED | **MANUAL ONLY** | Plain links to 058 and 065; no data transfer. |

## 6. Requirements explicitly not carried forward

- Fixed `0.1` baseline conversion factor.
- Drug-specific factors `0.05`, `0.03`, `0.01`.
- Suppression percentage.
- DHT bands and 30/85 ng/dL thresholds.
- `confidence = 0.8/0.7`.
- “Published adult-male DHT educational range”.
- Drug/dose input labels.
- Auto-draft, dashboard save, synthetic 1970 timestamp.
- AI context and raw JSON output.

These are recorded as suppressed or retired, not silently deleted from history.

## 7. R5 verdict

**R5 COMPLETE.** The original tool's fixed-factor conversion claim is rejected.
The replacement is a bounded measured-ratio description with explicit
`NOT_AVAILABLE` conversion and clinical outputs. The denominator for Tool 060
will be derived from the requirement ledger, not copied from 039, 056, 057, 058
or 059.
