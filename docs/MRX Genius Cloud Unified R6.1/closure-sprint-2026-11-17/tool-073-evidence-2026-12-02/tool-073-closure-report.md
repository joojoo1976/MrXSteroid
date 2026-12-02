# Tool 073 — Closure Report

| Field | Value |
| --- | --- |
| Tool | `mrx.tool.073-immune-system-optimizer` |
| Slug | `tool-073-immune-system-optimizer` |
| Category | `medical-monitoring` |
| Next tool | `mrx.tool.074-blood-pressure-tracker` |
| Baseline | `e17e03c412020d8e8f1103029e22f46d81d573c3` |
| Branch | `feat/tool-073-immune-system-optimizer` |
| Evidence tier | E3-local |
| Atomic ledger | 65 / 71 = 91.55% (0 PASS_WITH_GAP) |
| Release status | **NOT RELEASED** |
| Owner acceptance | **PENDING** |

## What was wrong

The legacy tool returned a 0–100 `immune_resilience_score` built on an unshown +20 baseline plus fixed weights, and mapped it to `compromised` / `moderate` / `robust` bands. The most dangerous branch was vitamin D: an **untested** value silently received **+15**, so a person who entered nothing could still be shown a favourable band. Untested values were never distinguishable from tested ones.

The schema used `z.any()` with a non-strict result, the adapter passed the raw engine result through, and the UI pre-filled `45`, `7.5`, `hard`, `false` and `true`, auto-drafted, wrote to a Bio-Dashboard and stamped a fake `1970-01-01T00:00:00.000Z`, a fabricated reference range and `confidence: 0.8`.

## What was done

- The engine now records the exact observation and performs no arithmetic.
- The schema is strict at input, observation, result, provenance and canonical output.
- A six-stage guarded pipeline returns `{ ok: false, error }` on any failure and never exposes a raw result.
- The UI starts EMPTY with blank entries, exposes EMPTY/PARTIAL/INVALID/FULL/DEGRADED, and exports CSV only when FULL.
- The GENIUS-12 record shows 12 boxes in fixed order with 5 CORE boxes.
- i18n is 143/143 EN/AR with real Arabic copy.
- The catalog description no longer advertises immune scoring.
- The AI explainer is excluded for this slug.

## Evidence

- 10 focused test files, **86/86 passed**.
- `tsc --noEmit` 0, scoped ESLint 0, `next build` 0.
- Routes **5/5**; browser matrix **59/59** across 16 scenarios, 0 console errors, 0 health requests.
- Source manifest, before/after CSV, R0 hashes and R0 source copies are included.

## Honest limitations

- **No full-repository green is claimed**: 7372 passed, 47 failed, 5 skipped. Four baseline failures were reproduced; the rest were not all triaged and none is a Tool 073 file.
- The stale catalog-count assertions were corrected from `264/4 planned` to the measured `268 implemented / 0 planned`; production code was untouched and the change impact is documented in `tool-073-change-impact-catalog-count.md`.
- Headless Chrome did not persist the CSV download, so the CSV was captured from the page Blob and saved as the artifact.
- Clinical validity is **not established**. The tool is a record, not an assessment.

## Open items

- E4 independent clinical review — BLOCKED
- E5 clinical validation or outcome study — BLOCKED
- Owner acceptance — PENDING
- D-CLIN, D-C4, D-C5, D-W18 — OPEN
- No deploy, database, migration, RLS or Supabase action was performed or is proposed here.
