# Tool 063 — guarded pipeline report (2026-11-29)

## Flow

```
raw UI draft
  → parseWeekText (Arabic digits, integer only, 0–104)
  → evaluateSuppressionDraft (EMPTY / PARTIAL / INVALID / READY)
  → SuppressionInputSchema.safeParse (strict)
  → calculateSuppressionTimeline (pure arithmetic)
  → SuppressionResultSchema.safeParse
  → toDescriptiveResult (14 suppressed claims, null clinical fields)
  → SuppressionDescriptiveResultSchema.safeParse
  → buildSuppressionOutputFromResult (registry identity + provenance + 8 findings)
  → isToolOutput guard
  → SuppressionOutputSchema.safeParse
  → canonical ToolOutput
```

Any failed guard returns `{ok:false}`; the UI maps READY + no output to
`DEGRADED` and shows no clinical value.

## Module boundaries

| Layer | Path | Responsibility |
|---|---|---|
| schema | `lib/tools/schemas/tool-063-…ts` | strict input/result/descriptive/output |
| engine | `lib/tools/engines/tool-063-…ts` | pure weeks/months/blocks arithmetic |
| contract | `lib/tools/r6/tool-063-…-contract.ts` | parsing, field contract, claims, CSV, cross-links |
| pipeline | `lib/tools/r6/tool-063-…-pipeline.ts` | guarded createToolOutput |
| adapter | `lib/tools/adapters/tool-063-…ts` | compatibility wrapper only |
| UI | `components/tools/tool-063-…tsx` | blank-first state, inputs, result, N/A, export |
| GENIUS | `components/tools/tool-063-…genius.tsx` | 12 boxes, CORE-5 |

The adapter does not calculate; it delegates to the pipeline. The component
does not calculate; it calls the contract and pipeline.

## Determinism

- No `Date.now()` in the engine.
- Timestamps are injected by the component/pipeline options.
- No randomness, locale-dependent math or environment input.
- `cycle_months` uses `Math.round(value * 10) / 10`.

## Failure handling

- Invalid weeks: engine is not called.
- Invalid engine output: pipeline rejects before envelope construction.
- Invalid descriptive extension: rejected before output.
- Envelope guard failure: `{ok:false}`, UI DEGRADED.
- Forced-failure UI test proves DEGRADED with no result and disabled export.

## Tests

`lib/tools/r6/tool-063-testicular-suppression-calculator-pipeline.test.ts` — 4 tests:
valid envelope, all clinical fields unavailable, invalid input rejection,
eight findings + zero boundary.
