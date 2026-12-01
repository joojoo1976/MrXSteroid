# Tool 061 — Design and Contracts (pre-implementation)

- **Date:** 2026-11-29
- **Scope:** descriptive, session-local tracking of self-reported weekly shed counts
- **Evidence target:** E3-local; achieved. E4 deployed-origin verification was not authorised in this cycle.
- **W18:** not approved; no persistence, sync or history

## 1. Capability statement

The tool accepts 3–12 user-entered weekly shed counts and an optional
self-reported Norwood stage. It computes descriptive arithmetic only:

- number of entries;
- average weekly count, rounded to one decimal;
- minimum and maximum;
- last-minus-first reported change;
- reported direction (increase/decrease/unchanged).

It does **not** diagnose hair loss, identify a cause, stage severity, predict
future loss, estimate density, measure DHT, interpret 5-ARI use, recommend a
drug or dose, or claim treatment success.

## 2. Input contract

Strict object:

    {
      weekly_shed_counts: number[],  // integer, length 3..12, each 0..500
      norwood_stage: number | null   // integer 1..7, or null = not reported
    }

Rules:

- no extra keys;
- no defaults;
- no floats, NaN or Infinity;
- the two former fields on_5ari and weeks_since_start are rejected;
- Norwood is the user's own selection, never inferred;
- null means "not reported", not "stage 0" and not a normal stage.

## 3. Result contract

Engine result (strict):

    {
      weekly_shed_counts: number[],
      entry_count: number,
      average_weekly_shed: number,
      min_weekly_shed: number,
      max_weekly_shed: number,
      reported_change: number,
      reported_direction: 'increased' | 'decreased' | 'unchanged',
      self_reported_norwood_stage: number | null,
      formula_id: 'descriptive-shed-arithmetic-v1',
      constants_id: 'none'
    }

Descriptive extension (strict):

    {
      trend_interpretation: 'NOT_AVAILABLE',
      trend_reason: 'NO_VALIDATED_HAIR_LOSS_MODEL',
      stage_interpretation: 'NOT_AVAILABLE',
      stage_reason: 'NO_APPROVED_NORWOOD_BANDING',
      clinical_assessment: 'NOT_AVAILABLE',
      clinical_reason: 'NO_DIAGNOSIS_OR_CAUSE',
      dht_analysis: 'NOT_AVAILABLE',
      dht_reason: 'NO_DHT_INPUT_OR_ASSAY',
      reference_range: null,
      claims_suppressed: 10
    }

## 4. Arithmetic definitions

For counts c1..cn:

- entry_count = n
- average = round1((c1 + ... + cn) / n)
- min = minimum(c)
- max = maximum(c)
- reported_change = round1(cn - c1)
- direction = increased if change > 0; decreased if change < 0; unchanged if 0

Round1 is Math.round(value * 10) / 10. No imputation, interpolation,
weighting, smoothing or threshold is applied.

## 5. UI state machine

| State | Condition | Result |
|---|---|---|
| EMPTY | no counts and no stage | none |
| PARTIAL | counts < 3 valid entries, or only stage selected | none |
| INVALID | any non-integer/out-of-range/too many counts, or invalid stage | none |
| READY | counts 3..12 valid; stage blank, unknown or 1..7 | pipeline run |
| FULL | READY + pipeline success | result |
| DEGRADED | READY + pipeline failure | no substitute value |

## 6. Field contract

| Field | Type | Bounds | Required | Notes |
|---|---|---|---|---|
| weeklyShedCounts | text list parsed to integer[] | 3..12 entries, 0..500 | yes | comma, space or newline |
| norwoodStage | select | '', 'unknown', '1'..'7' | no | self-reported only |

## 7. Safety controls

- 10 unsupported claims are recorded, suppressed, E0, no source.
- No clinical reference range is created.
- No confidence score; provenance confidence is null.
- No data quality inference; dataQuality is not_assessed.
- No photo/camera/upload.
- No AI context, model call or external transfer.
- No localStorage/sessionStorage/cookie/draft/dashboard save.
- History box: NOT_AVAILABLE because W18 is not approved.
- Feedback/rating is local state only and is not submitted.

## 8. Implementation files

Owned:

- lib/tools/schemas/tool-061-hair-loss-tracker.ts
- lib/tools/engines/tool-061-hair-loss-tracker.ts
- lib/tools/adapters/tool-061-hair-loss-tracker.ts
- lib/tools/r6/tool-061-hair-loss-tracker-contract.ts
- lib/tools/r6/tool-061-hair-loss-tracker-pipeline.ts
- components/tools/tool-061-hair-loss-tracker.tsx
- components/tools/tool-061-hair-loss-tracker.genius.tsx
- i18n/tool-061-hair-loss-tracker.json

Shared, one-line/set changes only:

- lib/tools/r6/manifest.ts — add Tool061 to R6_EXEMPT_SLUGS.
- lib/tools/smartToolsCatalog7.ts — replace the unsupported DHT description
  with the descriptive scope; identity and route unchanged.
- lib/tools/adapters/tool-061-065-batch.test.ts — update the 061 assertion only.

## 9. Test matrix

- engine: mean, count, min/max, change, direction, determinism, no bands.
- schema: strict, bounds, integers, null stage, retired fields.
- contract: parser separators, no silent drop, states, claims, CSV.
- pipeline: envelope, N/A reasons, provenance, no prediction/band/dose.
- UI: EMPTY/PARTIAL/INVALID/FULL/DEGRADED, no persistence, AR RTL.
- GENIUS: 12 boxes, CORE-5, what-if, history N/A, export disabled before result.
- shared: 061–080 header preference; manifest; route build; browser EN/AR/mobile.

## 10. Explicit non-goals

No diagnosis, cause, prognosis, prediction, clinical staging, reference range,
Norwood banding, DHT inference, photo analysis, density measurement, drug or
dose advice, treatment efficacy, AI, persistence, sync or history.
