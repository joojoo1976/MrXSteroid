# Tool 059 — R0 Read-Only Forensic Baseline

- **Tool:** `mrx.tool.059-androgen-receptor-optimizer`
- **Slug:** `tool-059-androgen-receptor-optimizer`
- **Category:** `hormonal-health`
- **Version in registry:** `1.0.0`
- **Access tier:** `free`
- **Registry order:** 750
- **EN route:** `/smarttools/hormonal-health/tool-059-androgen-receptor-optimizer`
- **AR route:** `/ar/smarttools/hormonal-health/tool-059-androgen-receptor-optimizer`
- **Repository:** `E:\MrXSteroid-main`
- **Branch:** `main`
- **HEAD at R0:** `f6bc970fc1084e276ba29d703c4af9aca08b3a53`
- **HEAD subject:** `test: cover checkout region synchronization` (George Mourice, 2026-11-28 04:29:44 +0200)
- **Working tree at R0:** 450 dirty entries (`git status --porcelain | Measure-Object -Line`), overwhelmingly pre-existing and unrelated to 059.
- **Audit type:** read-only. No file was modified during the R0 inspection.

> This document was authored after the first 059 mutations, but every value below
> was captured from the unmodified tree before those mutations. It is a record of
> the baseline, not a claim that the baseline still exists on disk.

## 1. Registry identity (asserted, not guessed)

Source: `lib/tools/registry.ts` line 100.

| Property | Baseline value |
|---|---|
| toolId | `mrx.tool.059-androgen-receptor-optimizer` |
| slug | `tool-059-androgen-receptor-optimizer` |
| version | `1.0.0` |
| category | `hormonal-health` |
| route | `/smarttools/hormonal-health/tool-059-androgen-receptor-optimizer` |
| accessTier | `free` |
| order | 750 |

No identity, route, version, category or access-tier change was made in this cycle.

## 2. Baseline 059 file inventory and SHA-256

| File | SHA-256 (baseline) |
|---|---|
| `lib/tools/engines/tool-059-androgen-receptor-optimizer.ts` | `ff59297fbc54842b58281b09dc05529bb7452a41ce9380b35225cba32dcf5951` |
| `lib/tools/engines/tool-059-androgen-receptor-optimizer.test.ts` | `d9943d91f3ce72a835a7128f212b913319ba754f609a064ce0091c0a4580e02a` |
| `lib/tools/schemas/tool-059-androgen-receptor-optimizer.ts` | `4c5a54eb765e1a6811c88b6887ec33f3763837f78bf0b4de04967b71ea216c53` |
| `lib/tools/adapters/tool-059-androgen-receptor-optimizer.ts` | `5dfee9a6d0864ebcd96e45c5342e9939bccc6cecc644f212dc6a66d45fb82685` |
| `components/tools/tool-059-androgen-receptor-optimizer.tsx` | `0e83a3e0dfaad09781d4f8c96924421b57035a1e600856da35ce2ad84e1f2e03` |
| `i18n/tool-059-androgen-receptor-optimizer.json` | `b6b9fb4b129303d2c382c3d830026a799d492fc022943ec4b27ccd3a6948d55a` |

The baseline did **not** contain:

- `components/tools/tool-059-androgen-receptor-optimizer.genius.tsx`
- any `lib/tools/r6/tool-059-*` file
- any 059 R6.1 test other than the single legacy engine test

## 3. Baseline defects confirmed in source

1. **Unsupported primary output.** `scoreReceptorResponsiveness` produced a 0–100
   “receptor responsiveness score” from training days, sleep hours, weeks since a
   break and cycle week, then returned `score`, a band and recommendations. No
   approved receptor or clinical source was cited. The number has no measurement
   basis: receptor sensitivity is not derivable from those four self-reports.
2. **Recommendation channel.** The engine emitted behavior guidance (including
   cycle/break advice) from the unsupported score.
3. **Pre-filled example values.** The component initialized
   `{ trainingDays: '4', sleepHours: '8', weeksSinceLastBreak: '10', cycleWeek: '0' }`,
   so a first-time visitor saw a result without entering anything.
4. **Automatic persistence.** The component auto-drafted and committed a
   Bio-Dashboard snapshot without an explicit save action.
5. **Fabricated timestamp.** The snapshot path injected
   `1970-01-01T00:00:00.000Z`.
6. **Raw JSON output.** The visible result was `JSON.stringify(result)`, not a
   typed user report.
7. **Non-strict schema.** `z.any()` was used for `keyFindings`, `provenance`
   and `seoLinks`; the object was not `.strict()`, so unknown keys passed.
8. **Accessibility/landmark gaps.** No `<main>`; no ARIA error wiring; no
   `aria-invalid`/`aria-describedby`; no labelled result region.
9. **No typed GENIUS-12 result surface and no what-if panel.**
10. **Evidence dossier status.** R5 dossier line 655–700 records `PARTIAL` and
    formula `NOT RUN`; all ten proposals P1–P10 are `NOT IMPLEMENTED` or
    `PARTIAL`.
11. **Forensic audit verdict.** `TOOL-059-R6.1-FORENSIC-AUDIT.md` records
    `PARTIAL`, no owner acceptance and no deployment ID. It is not release
    evidence.
12. **Legacy test expectations.** The only 059 test file contained three numeric
    assertions asserting the fabricated score (base input → 90), not a clinical
    or arithmetic invariant.

## 4. Shared consumers found before mutation

- `lib/tools/adapters/tool-056-060-batch.test.ts` imports
  `buildReceptorResponsivenessOutput` and, at baseline, asserted
  `score === 90`, a `RECEPTOR_SCORE` finding and `provenance.unit === 'score'`.
  This is a cross-tool test contract: changing 059 necessarily requires updating
  only the 059 case.
- `lib/tools/r6/manifest.ts` `R6_EXEMPT_SLUGS` ended at 058, so 059 would have
  received the generic shell unless added.
- No production route imports the 059 adapter besides the legacy component.
  The route itself is driven by the registry and the component filename, both
  unchanged.

## 5. Baseline route/runtime facts

- Dev server: local only, not E4. Local screenshots cannot promote evidence to
  E4 and are not a release.
- No deployment ID, live URL, owner acceptance or production runtime evidence
  exists for 059.
- Baseline build/test status for 059 was not re-executed before mutation; the
  dossier’s `PARTIAL / NOT RUN` status is the authoritative baseline claim.

## 6. Safety scope applied from R0 onward

Allowed:

- display the four values exactly as entered;
- compute `sleep_debt_hours_per_week = max(0, 7×7 − sleep_hours×7)` against an
  explicitly arithmetic 7 h/night reference;
- explain assumptions, limits and the absence of evidence;
- export the entered values plus the arithmetic description.

Forbidden and removed:

- receptor activity, sensitivity, upregulation or downregulation claims;
- score, band, percentile, confidence, reference range or clinical
  classification;
- diagnosis, treatment, dose, cycle, protocol or supplement advice;
- persistence, drafts, dashboard commit, AI context, invented timestamps;
- converting the arithmetic description into a usage recommendation.

Any missing evidence yields `NOT_AVAILABLE` with a stated reason. It is never
replaced by an estimate.

## 7. R0 conclusion

The legacy 059 could not be repaired by relabeling. Its primary number was
unsupported, so the cycle replaces the claim with a descriptive contract and
suppresses the receptor claims at E0 pending specialist approval. This is a
scope reduction, not a clinical validation, and it does not release the tool.
