# Tool 076 — Descriptive Implementation Evidence

**Tool:** `mrx.tool.076-blood-viscosity-calculator`  
**Product name (preserved):** Blood Viscosity Calculator / حاسبة لزوجة الدم  
**Date:** 2026-12-03  
**Owner authorisation:** `owner/D-BATCH36-TOOL076-SCOPED-WAIVER-2026-12-03.md`  
**Source commit:** `cde0ceb0` — `feat(tool-076): implement descriptive blood rheology record`  
**Pre-work commit:** `ad5a76b069e67f0491e7c11da7296e2d793bedc6`  
**Baseline main:** `dfef7933e3524aad93a1bfafdb2331dc0ff678a1`

## Verdict

Tool 076 now has a complete **descriptive blood-rheology observation record** implementation at **E3-local** evidence:

- 28/28 implementation ledger rows PASS (up from the preserved 0/28 baseline);
- 9 focused test files / 47 tests PASS;
- TypeScript exit 0, scoped ESLint 0 errors, production build exit 0 (505/505 static pages);
- canonical EN/AR routes 200, legacy route 308 to canonical;
- EN/AR browser evidence at 390 and 1440 px, RTL, no horizontal overflow, 0 console/network entries.

This is **not** Batch 36 acceptance and **not** owner release. Batch 36 remains **BLOCKED**. E4, E5, D-C4, D-CLIN and owner release remain independently closed/pending.

## What changed

The legacy HCT→cP equation, relative score, bands, corrections, fixed 3.5–4.5 cP reference range, confidence and thrombotic warning are retired. The tool now:

1. collects hematocrit (30–65%);
2. optionally collects total protein (4.5–10.0 g/dL);
3. optionally records self-reported hydration and androgen-exposure context;
4. optionally records a **directly measured** viscosity with specimen, unit, shear rate, method, temperature, date and source;
5. echoes observations exactly and reports measurement-context provenance as `COMPLETE` or `PARTIAL`;
6. forces every interpretation to `NOT_AVAILABLE`;
7. exposes six suppressed outputs explicitly in the UI and CSV;
8. keeps `clinical_assessment` `NOT_AVAILABLE`, `reference_range` null, `confidence` null and `dataQuality` `not_assessed`.

The canonical guarded path is:

```text
Strict Input → Validated Observation → Deterministic Descriptive Engine
→ Result Schema → Canonical ToolOutput Guard → Full Output Schema
```

Every failure returns `{ ok: false, error }`; the engine result is never passed through raw.

## UI and language

- Five explicit states: `EMPTY`, `PARTIAL`, `INVALID`, `FULL`, `DEGRADED`.
- Twelve GENIUS boxes; CORE-5 is exactly `[2,3,7,9,12]`.
- No History and no Rating box is rendered before W18 approval.
- 127 EN keys and 127 AR keys with exact parity; Arabic RTL and Arabic-Indic numerals supported.
- Local CSV only after explicit user action; no storage, database, cloud sync or AI context.
- No patient-like defaults, no auto-draft and no fake 1970 timestamp.

## Evidence map

| Evidence | File |
|---|---|
| Executive summary / this file | `README.md` |
| Full implementation report | `tool-076-implementation-report.md` |
| 28-row ledger before → after | `tool-076-atomic-ledger-after.{md,csv,json}` |
| Claims suppression (10 families) | `tool-076-claims-suppression-after.{md,csv,json}` |
| E0–E5 gate matrix | `tool-076-implementation-gate-matrix.md` |
| Test matrix | `tool-076-test-matrix.md` |
| Browser evidence | `tool-076-browser-evidence.md` and `browser/` |
| Source before/after hashes | `tool-076-source-integrity-after.md`, `artifacts/tool-076-before-after-hashes.json` |
| Original 19-file manifest verification | `logs/original-19-file-manifest-verify.txt` |
| Final logs | `logs/` |
| Hash manifest | `SHA256SUMS.txt` |

## Preserved history

The original package `../tool-076-evidence-2026-12-03/` was not edited. Its 19-file manifest was re-verified **19/19, 0 mismatches** before this package was added. The original 28-row ledger remains 0/28 BLOCKED, byte-identical, as the historical baseline.

## Honest limits

The full repository suite is **not green**: 26 failed files / 48 failed tests, with **zero Tool 076 failures**. These are pre-existing/out-of-scope failures and are recorded in `logs/full-suite.log` and `tool-076-test-matrix.md`. No clinical validity is claimed; no deployment was performed.
