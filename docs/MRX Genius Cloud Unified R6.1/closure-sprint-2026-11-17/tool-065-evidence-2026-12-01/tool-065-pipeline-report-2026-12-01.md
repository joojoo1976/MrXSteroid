# Tool 065 — guarded pipeline report (2026-12-01)

## Flow

```
raw UI draft (dose per administration, doses per week)
  → parseDecimalText (Arabic digits, 2-decimal precision, 1–500 / 0.5–14)
  → evaluateExposureDraft (EMPTY / PARTIAL / INVALID / READY)
  → TestosteroneExposureInputSchema.safeParse (strict)
  → calculateTestosteroneExposure (pure arithmetic)
  → TestosteroneExposureResultSchema.safeParse
  → toDescriptiveExposureResult (16 suppressed claims, null clinical fields)
  → TestosteroneExposureDescriptiveResultSchema.safeParse
  → buildExposureOutputFromResult (identity + provenance + 9 findings)
  → isToolOutput guard
  → TestosteroneExposureOutputSchema.safeParse
  → canonical ToolOutput
```

Any failed guard returns `{ok:false}`; the UI maps READY + no output to **DEGRADED** and shows no clinical value.

## Module boundaries

| Layer | Path | Responsibility |
|---|---|---|
| schema | `lib/tools/schemas/tool-065-aromatase-conversion-calculator.ts` | strict input/result/descriptive/output |
| engine | `lib/tools/engines/tool-065-aromatase-conversion-calculator.ts` | pure dose/frequency arithmetic |
| contract | `lib/tools/r6/tool-065-aromatase-conversion-calculator-contract.ts` | parsing, field contract, claims, CSV, cross-links |
| pipeline | `lib/tools/r6/tool-065-aromatase-conversion-calculator-pipeline.ts` | guarded canonical output |
| adapter | `lib/tools/adapters/tool-065-aromatase-conversion-calculator.ts` | thin registry wrapper; no E2/confidence/storage |
| UI | `components/tools/tool-065-aromatase-conversion-calculator.tsx` | blank-first form, 5 states, N/A panels, export |
| GENIUS | `components/tools/tool-065-aromatase-conversion-calculator.genius.tsx` | 12 boxes, CORE-5, descriptive what-if |

## Arithmetic

```
weekly_testosterone_mg        = round(testosterone_mg_per_dose × doses_per_week, 1)
daily_average_testosterone_mg = round(weekly_testosterone_mg / 7, 1)
```

Worked examples:

| Dose (mg) | Doses/week | Weekly (mg) | Daily (mg) |
|---:|---:|---:|---:|
| 200 | 3 | 600 | 85.7 |
| 37.5 | 2.5 | 93.8 | 13.4 |
| 100 | 0.5 | 50 | 7.1 |
| 1 | 0.5 | 0.5 | 0.1 |
| 500 | 14 | 7000 | 1000 |

No clinical coefficient, body-fat factor, inhibitor multiplier or reference range is applied.

## Failure handling

- Invalid input never reaches the engine.
- A schema-invalid engine result throws before envelope construction.
- The adapter has no fallback E2, default or synthetic clinical value.
- The forced-failure test proves the UI shows DEGRADED and disables export.

## Test evidence

`focused-tests.log`: 10 files / 81 tests passed in 11.83 s (engine 7, schema 10, contract 13, pipeline 5, UI 9, degraded 1, adapter 5, header 18, manifest 6, AI 7).

