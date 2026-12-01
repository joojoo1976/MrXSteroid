# Tool 061 — Adapter and pipeline evidence

## Canonical path

`raw input → zod strict input schema → calculateHairLossTracker → strict result schema → toDescriptiveResult → strict descriptive result schema → buildHairLossOutputFromResult → isToolOutput guard → ToolOutput`

Every boundary is parsed again. The adapter is a thin delegate; it does not add arithmetic, defaults, recommendations or narrative.

## Files

| Layer | File | Responsibility |
|---|---|---|
| Schema | `lib/tools/schemas/tool-061-hair-loss-tracker.ts` | strict input/result schemas; limits; N/A extension; exported aliases |
| Engine | `lib/tools/engines/tool-061-hair-loss-tracker.ts` | arithmetic only |
| Pipeline | `lib/tools/r6/tool-061-hair-loss-tracker-pipeline.ts` | descriptive N/A mapping and canonical envelope |
| Adapter | `lib/tools/adapters/tool-061-hair-loss-tracker.ts` | public delegate to the pipeline |
| UI contract | `lib/tools/r6/tool-061-hair-loss-tracker-contract.ts` | parsing, drafts, CSV, claims, capability, cross-tool links |

## Descriptive result extension

The strict result schema adds four literal `NOT_AVAILABLE` fields with stable reasons:

- `trend_interpretation` — no validated model maps counts to a hair-loss trend.
- `stage_interpretation` — no approved severity conversion; the stage is a record only.
- `clinical_assessment` — no diagnosis, cause or clinical assessment.
- `dht_analysis` — no DHT input, assay or validated inference.

`reference_range` is `null`, not a fabricated range. `claims_suppressed` is 10.

## Envelope

- `toolId: mrx.tool.061-hair-loss-tracker`; version `1.0.0`.
- `status: 'ready'`; `provenance.source: 'manual'`; `confidence: null`; `dataQuality: 'not_assessed'`.
- Unit `counts/week`; no reference range, no score, no percentile.
- Key findings: `AVERAGE_WEEKLY_SHED`, `ENTRY_COUNT`, `REPORTED_DIRECTION`, plus the three N/A findings (`TREND_INTERPRETATION`, `STAGE_INTERPRETATION`, `CLINICAL_ASSESSMENT`). Values are numbers/strings only; no clinical interpretation.
- The output is checked by `isToolOutput` before return.

## Guard behaviour

| Condition | Result |
|---|---|
| Missing/short/long/non-integer/out-of-range counts | zod rejection; no engine call |
| Extra key, retired `on_5ari`/`weeks_since_start`, float, `NaN`, `Infinity`, string | zod rejection |
| Valid input | canonical output; no mutation of input |
| Engine or descriptive result malformed | pipeline throws a controlled validation error; no partial value |
| UI invalid/partial | no output; localized field errors |

## CSV

`buildHairLossCsv` emits only entered counts, `entry_count`, arithmetic mean/min/max/change/direction, the stage record and the four N/A reasons. It does not emit a diagnosis, threshold, band or recommendation. The timestamp uses the canonical output `generatedAt`. The file is downloaded locally by a Blob; no upload.

## Tests

- `tool-061-hair-loss-tracker-pipeline.test.ts` — 6 tests.
- `tool-061-hair-loss-tracker-contract.test.ts` — 10 tests.
- `tool-061-hair-loss-tracker-runtime-negative.test.ts` — 9 source/runtime negative checks.
- `tool-061-065-batch.test.ts` — 5 combined adapter tests.
- `tool-061-hair-loss-tracker-i18n.test.ts` — 3 dictionary/source checks.
