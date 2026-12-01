# Tool 059 — Identity and Field Crosswalk

## Identity (no change)

| Element | Original | R6.1 | Change |
|---|---|---|---|
| toolId | `mrx.tool.059-androgen-receptor-optimizer` | same | none |
| slug | `tool-059-androgen-receptor-optimizer` | same | none |
| version | `1.0.0` | same | none |
| category | `hormonal-health` | same | none |
| EN route | `/smarttools/hormonal-health/tool-059-androgen-receptor-optimizer` | same | none |
| AR route | `/ar/smarttools/hormonal-health/tool-059-androgen-receptor-optimizer` | same | none |
| access tier | `free` | same | none |
| order | 750 | same | none |
| title EN | Androgen Receptor Optimizer | same | retained for identity |
| title AR | محسّن مستقبلات الأندروجين | same | retained for identity |

The title is retained but the subtitle and body explicitly deny receptor
measurement. Identity continuity is not a claim of clinical function.

## Field crosswalk

| Original input | R6.1 input | Original output | R6.1 output |
|---|---|---|---|
| `training_days_per_week` | same key, [0,7] | contributed to score | echoed only |
| `sleep_hours` | same key, [0,14] | contributed to score | echoed + sleep-debt arithmetic |
| `weeks_since_last_break` | same key, [0,104] | contributed to score | echoed only |
| `current_cycle_week` | same key, [0,52] | contributed to score | echoed only |
| — | — | `score` 0–100 | removed |
| — | — | `band` | removed |
| — | — | `recommendations` | removed |
| — | — | — | `sleep_debt_hours_per_week` |
| — | — | — | `receptor_activity = NOT_AVAILABLE` |
| — | — | — | `clinical_assessment = NOT_AVAILABLE` |
| — | — | — | `reference_range = null` |

## File crosswalk

| Original file | R6.1 file | Action |
|---|---|---|
| engine | same path, rewritten | descriptive engine |
| schema | same path, rewritten | strict input/result |
| adapter | same path, rewritten | delegates to pipeline |
| component | same path, rewritten | local-only descriptive surface |
| i18n | same path, expanded | 106 keys per locale |
| engine test | same path, rewritten | arithmetic vectors |
| — | `lib/tools/r6/tool-059-...-contract.ts` | new |
| — | `lib/tools/r6/tool-059-...-pipeline.ts` | new |
| — | `components/tools/...genius.tsx` | new |

## Compatibility statement

The historic adapter function name `buildReceptorResponsivenessOutput` is kept
only so the shared 056–060 test can compile. Its output no longer contains a
score; the name is a legacy symbol, not a capability claim.
