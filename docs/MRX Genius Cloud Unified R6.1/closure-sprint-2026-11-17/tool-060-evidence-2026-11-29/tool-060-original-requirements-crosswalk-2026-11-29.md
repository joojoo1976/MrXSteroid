# Tool 060 — Original-Requirements Crosswalk

- **Tool:** `mrx.tool.060-5-alpha-conversion-calculator`
- **Date:** 2026-11-29
- **Baseline:** `tool-060-r0-forensic-baseline-2026-11-29.md`
- **Reconciliation:** `tool-060-r5-history-reconciliation-2026-11-29.md`
- **Purpose:** compare the original product label/intent with what was actually
  delivered, and record every requirement that was replaced, retired or left unmet.

## 1. What the original requirement actually was

`SMARTTOOLS_SPEC.md` line 153 lists only the name:

> 60. 5-Alpha Conversion Calculator — حاسبة التحويل 5-ألفا

It supplies no equation, inputs, outputs, populations, units, sources or limits.
The behavioural "original requirement" therefore has to be reconstructed from
the legacy source that existed at R0, not from the index line. R5 §2 did that:

| Dimension | Legacy behaviour at R0 |
|---|---|
| Input | One total-testosterone value in ng/dL plus a 5-ARI drug choice |
| Output | Estimated DHT, a "conversion share", a suppression percentage, a clinical band and warnings |
| Formula | `DHT = testosterone × 0.1`, then drug factors `0.05 / 0.03 / 0.01` |
| Evidence | No study, population, assay, uncertainty or model form |
| Assay handling | None |
| Clinical output | DHT bands `<30 / 30–85 / >85 ng/dL` and a confidence value |
| Persistence | Dashboard save and an auto-draft with a synthetic 1970 timestamp |
| AI context | Raw result JSON sent to the shared explainer |

That legacy behaviour was **not** a conversion measurement. DHT was never
measured; it was manufactured from testosterone.

## 2. Crosswalk

Status vocabulary: **MET** = delivered and evidenced; **REPLACED** = original
formula retired and replaced by a safe, cited operation; **RETIRED** = removed
because it cannot be supported; **NOT_MET** = not achieved in this cycle.

| # | Original / implied requirement | Delivered at 2026-11-29 | Status | Evidence / reason |
|---|---|---|---|---|
| O-01 | Stable identity and route | toolId, slug, version 1.0.0, category, order 760, tier free, canonical hierarchical route preserved | MET | `registry.ts:101`; route probe EN/AR 200 |
| O-02 | A calculation using the user's testosterone | Uses measured total testosterone as the denominator | MET | Engine input `testosterone_ng_dl` |
| O-03 | A DHT estimate | Removed. No estimate is produced | RETIRED | No validated model; `C-060-01`/`C-060-08` suppressed |
| O-04 | A "conversion" percentage | Replaced by the measured DHT/testosterone arithmetic ratio | REPLACED | `C-060-02`; formula report |
| O-05 | Drug/dose input and per-drug factor | Removed; no drug field, no dose, no factor | RETIRED | `C-060-04`, `C-060-07`; runtime-negative scan |
| O-06 | Suppression percentage | `NOT_AVAILABLE`; never computed | RETIRED | Contract and schema |
| O-07 | DHT clinical bands (<30 / 30–85 / >85) | Removed; no band, threshold or classification | RETIRED | `C-060-05`; runtime-negative scan |
| O-08 | Reference range | `reference_range: null` | RETIRED | `C-060-05`; schema |
| O-09 | Confidence value | `confidence: null`; `dataQuality: not_assessed` | RETIRED | Pipeline provenance |
| O-10 | Clinical warning/interpretation | Explicit `clinical_assessment: NOT_AVAILABLE` and `PENDING_D_C4_D_CLIN` | REPLACED | No approved clinical model |
| O-11 | Hair-loss / prostate / outcome prediction | Not produced | RETIRED | `C-060-06` |
| O-12 | Assay handling | Three-state declaration: same assay vs different/unknown; status only, no interpretation | MET | Contract field 3; UI copy |
| O-13 | Unit handling | ng/dL only; no unit conversion | MET | Field contract; tests |
| O-14 | EN/AR parity | 103 keys per locale, localised states, units and NA reasons | MET | `tool-060-i18n.test.ts`; browser evidence |
| O-15 | GENIUS-12 / CORE-5 | 12 boxes rendered; CORE marks 2/3/7/9/12 | MET, with 3 explicit capability gaps | Crosswalk document |
| O-16 | History / account persistence | No history, no save, no auto-draft, no account write | RETIRED (by design) | `LAYER-GENIUS12-11` gap; privacy doc |
| O-17 | AI explanation | No AI call from 060; shared shell panel remains site-wide | REPLACED | Privacy doc; component has no AI code |
| O-18 | Empty/partial/invalid/full/degraded states | Implemented and tested | MET | 42 focused tests; DEGRADED mock test |
| O-19 | Release / owner acceptance | Not obtained | NOT_MET | `ACC-R6.1-4.a` PENDING_OWNER |

## 3. Semantic change that must remain visible

The product name still says "5-Alpha Conversion Calculator" because identity is
frozen. The delivered subtitle, result label and limitations say:

> Measured DHT-to-testosterone ratio — arithmetic only. This is not an
> enzyme-activity or in-vivo conversion measurement.

This is a deliberate narrowing, not a cosmetic rename. The tool does **not**
convert testosterone into DHT and does **not** claim to measure 5-alpha-reductase
activity. Any future copy that restores that claim requires a new source pack,
clinical sign-off and a new ledger.

## 4. Requirements explicitly not carried forward

- Fixed `0.1` conversion share.
- Drug factors `0.05`, `0.03`, `0.01`.
- Suppression percentage.
- DHT bands and the 30/85 ng/dL thresholds.
- Confidence `0.8/0.7`.
- "Published adult-male DHT range".
- Drug/dose labels.
- Auto-draft, dashboard save and the synthetic `1970-01-01` timestamp.
- Raw AI context transfer.

These are recorded as retired in R5 and in the safety/blocked-claims report; they
were not silently deleted from history.

## 5. Verdict

**CROSSWALK COMPLETE.** Every original behaviour is either delivered in a safe
form, explicitly retired, or recorded as not met. The largest change is O-03/O-04:
an unsourced DHT prediction became a measured arithmetic ratio. The largest
remaining product gap is O-19: no owner release decision.
