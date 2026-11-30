# Tool 064 — guarded pipeline report (2026-11-30)

## Flow

```
raw UI draft (months, optional sleep)
  → parseDecimalText (Arabic digits, 2-decimal precision, 0–36 / 0–14)
  → evaluateSpermDraft (EMPTY / PARTIAL / INVALID / READY)
  → SpermTimelineInputSchema.safeParse (strict)
  → calculateSpermTimeline (pure arithmetic)
  → SpermTimelineResultSchema.safeParse
  → toDescriptiveResult (16 suppressed claims, null clinical fields)
  → SpermTimelineDescriptiveResultSchema.safeParse
  → buildSpermTimelineOutputFromResult (identity + provenance + 9 findings)
  → isToolOutput guard
  → SpermTimelineOutputSchema.safeParse
  → canonical ToolOutput
```

Any failed guard returns `{ok:false}`; the UI maps READY + no output to **DEGRADED** and shows no clinical value.

## Module boundaries

| Layer | Path | Responsibility |
|---|---|---|
| schema | `lib/tools/schemas/tool-064-sperm-production-optimizer.ts` | strict input/result/descriptive/output |
| engine | `lib/tools/engines/tool-064-sperm-production-optimizer.ts` | pure months/weeks/blocks arithmetic |
| contract | `lib/tools/r6/tool-064-sperm-production-optimizer-contract.ts` | parsing, field contract, claims, CSV, cross-links |
| pipeline | `lib/tools/r6/tool-064-sperm-production-optimizer-pipeline.ts` | guarded canonical output |
| adapter | `lib/tools/adapters/tool-064-sperm-production-optimizer.ts` | thin registry wrapper; no score/confidence/storage |
| UI | `components/tools/tool-064-sperm-production-optimizer.tsx` | blank-first form, 5 states, N/A panels, export |
| GENIUS | `components/tools/tool-064-sperm-production-optimizer.genius.tsx` | 12 boxes, CORE-5, descriptive what-if |

## Arithmetic

```
cycle_weeks               = round(months × 4.345, 1)
completed_12_week_blocks  = floor(cycle_weeks / 12)
weeks_into_current_block  = round(cycle_weeks − blocks × 12, 1)
```

When rounding pushes `weeks_into_current_block` to 12, the engine increments the block and resets the remainder to 0. This is a display-safe rollover, not a clinical threshold.

Worked examples:

| Months | Weeks | Blocks | Into block |
|---:|---:|---:|---:|
| 0 | 0 | 0 | 0 |
| 3 | 13.0 | 1 | 1.0 |
| 6 | 26.1 | 2 | 2.1 |
| 12 | 52.1 | 4 | 4.1 |
| 36 | 156.4 | 13 | 0.4 |

## Failure handling

- Invalid input never reaches the engine.
- A schema-invalid engine result throws before envelope construction.
- The adapter has no fallback score, default or synthetic clinical value.
- The forced-failure test proves the UI shows DEGRADED and disables export.

## Test evidence

`focused-tests.log`: 10 files / 79 tests passed in 9.49 s (engine 7, schema 10, contract 13, pipeline 5, UI 8, degraded 1, adapter 5, header 18, manifest 6, AI 6).
