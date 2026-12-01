# Tool 063 — final closure (2026-11-29)

## Identity

| Field | Value |
|---|---|
| Tool ID | mrx.tool.063-testicular-suppression-calculator |
| EN | Testicular Suppression Calculator |
| AR | حاسبة قمع الخصية |
| Category | hormonal-health |
| EN route | /smarttools/hormonal-health/tool-063-testicular-suppression-calculator |
| AR route | /ar/smarttools/hormonal-health/tool-063-testicular-suppression-calculator |
| Branch | feat/tool-063-testicular-suppression-calculator |
| Source commit | a071bbd8dc14bbe38f0422d117193484635e3a00 |
| Build ID | qtrdi23GQiTUKos493euD |

## Final status

| Gate | Status |
|---|---|
| Implementation | COMPLETE |
| E3-local evidence | 94.25% (82 / 87 applicable; 3 valid N/A) |
| E4 deployment | BLOCKED |
| E5 release | NOT RUN / NOT ACHIEVED |
| Owner acceptance | PENDING_OWNER |
| Release | NOT RELEASED |
| 100% claim | NOT MADE |

## What changed

The fabricated legacy model was removed in full: 40/70/90 suppression bands, +5% per 8 weeks, 95% ceiling, recovery months from cycle/tier/age, 12-week/moderate/age-28 defaults, auto-draft, dashboard save and AI context.

The tool now computes only descriptive duration arithmetic:

- cycle_months = round(weeks / 4.345, 1)
- completed_8_week_blocks = floor(weeks / 8)
- weeks_into_current_block = weeks - 8 × blocks

Every clinical field is explicit: clinical_assessment NOT_AVAILABLE, suppression depth null, recovery null, tier interpretation NOT_AVAILABLE, individual prediction NOT_AVAILABLE, PCT recommendation NOT_AVAILABLE, reference range null, confidence null, data quality not_assessed, 14 claims suppressed.

## Verification

| Check | Result |
|---|---|
| Focused Vitest | 10 files / 77 tests passed |
| tsc --noEmit | exit 0 |
| Scoped ESLint | exit 0, 0 warnings |
| next build | exit 0, 505/505 pages |
| Route probe | EN 200, AR 200, legacy 308 |
| Browser | 14 snapshots + 14 screenshots, 0 console errors, 0 failures |
| Historical preservation | 056–062 untouched by this cycle |
| Shared isolation | 20 files; six shared files carry 063-only hunks |

## Why this is not 100%

The ledger has 87 applicable rows and 82 PASS/PASS_WITH_GAP, 4 BLOCKED and 1 PENDING_OWNER. A 100% claim would require every applicable row to be PASS with E3+ evidence and all non-local gates closed. That is not true:

- D-CLIN: no approved clinical suppression/recovery model.
- D-C4/D-C5: cross-tool and data-governance decisions open.
- E4: no authorized deployment.
- E5: not run; release not approved.
- Owner: no written acceptance.

The 94.25% is evidence coverage for the descriptive scope. It is not clinical validation and not a release score.

## Release condition

Do not merge, deploy or describe 063 as released until the owner closes the gates in tool-063-open-gates-2026-11-29.md. If a clinical model is later approved, it requires a new source, formula, population, limitations, reference intervals, confidence method and its own E3/E4 cycle; it must not reuse the retired legacy numbers.

## Bottom line

063 is implementation-complete, descriptive-only, E3-local at 94.25%, NOT RELEASED.
