# Tool 060 — Design and Contracts

- **Tool:** `mrx.tool.060-5-alpha-conversion-calculator`
- **Date:** 2026-11-29
- **Scope:** measured DHT-to-testosterone arithmetic ratio only
- **Implementation:** Next.js client component → guarded TypeScript pipeline →
  pure engine → strict schemas → canonical ToolOutput envelope

## 1. Contract summary

| Element | Contract |
|---|---|
| Inputs | 2 measured numbers + 1 assay-comparability declaration |
| Numeric unit | ng/dL only; no conversion, no mg, no nmol/L, no pg/mL |
| Output | 1 arithmetic ratio in percent + descriptive availability markers |
| Conversion fraction | `NOT_AVAILABLE` always |
| Clinical assessment | `NOT_AVAILABLE` always, reason `PENDING_D_C4_D_CLIN` |
| Reference range | `null` always |
| Persistence | none |
| AI | none in the tool |
| Export | user-triggered CSV, generated in memory |

## 2. Input contract

Defined in `lib/tools/r6/tool-060-5-alpha-conversion-calculator-contract.ts`
and enforced twice by `DhtRatioInputSchema`.

| Field | Type | Unit | Required | Guard | Notes |
|---|---|---|---|---:|---|
| `testosterone_ng_dl` | finite number | ng/dL | yes | `[1, 5000]` | measured total testosterone |
| `dht_ng_dl` | finite number | ng/dL | yes | `[1, 1000]` | measured DHT |
| `assay_comparability` | enum | — | yes | `same_lab_same_assay` or `different_or_unknown` | declaration, not verified by the tool |

The guards are input-safety bounds, not reference ranges and not clinical
thresholds. This is stated in EN and AR help copy.

The input object is `.strict()`: unknown keys, missing keys, `NaN`, infinities,
strings and out-of-range numbers are rejected. The UI parses decimal strings and
maps failures to field issues before the schema runs.

## 3. Output contract

`DhtRatioResultSchema` (`.strict()`):

| Field | Type | Meaning |
|---|---|---|
| `testosterone_ng_dl` | number | echoed measured input |
| `dht_ng_dl` | number | echoed measured input |
| `assay_comparability` | enum | echoed declaration |
| `dht_testosterone_ratio_pct` | number `[0.02, 100000]` | `DHT / T × 100`, rounded to 2 decimals |
| `comparability_status` | `ESTABLISHED` / `NOT_ESTABLISHED` | declaration status only |
| `ratio_definition` | literal | `measured-dht-over-testosterone-v1` |
| `formula_id` | literal | `ratio-arithmetic-v1` |
| `constants_id` | literal | `percent-scale-100` |
| `claims_suppressed` | literal `9` | number of recorded E0 claims |

`DhtRatioDescriptiveResultSchema` extends it with:

| Field | Value |
|---|---|
| `conversion_fraction` | `NOT_AVAILABLE` |
| `conversion_reason` | `NO_VALIDATED_IN_VIVO_CONVERSION_MODEL` |
| `clinical_assessment` | `NOT_AVAILABLE` |
| `clinical_assessment_reason` | `PENDING_D_C4_D_CLIN` |
| `reference_range` | `null` |

No optional fields. No generic record. No `z.any()`. No defaults.

## 4. Invariants

1. The denominator is always a measured positive testosterone value.
2. The ratio is dimensionless before scaling; the percentage unit is explicit.
3. The ratio is a pure function of the two measured values; it is independent of
   locale, unit system, time, user, assay declaration and browser.
4. The assay declaration changes only `comparability_status`, never the ratio.
5. Conversion and clinical outputs are literals, not computations.
6. No output field can carry a dose, cycle, protocol, band, score, probability,
   confidence, recommendation or reference range.
7. Repeated calls with the same input return the same numeric result.
8. The engine has no I/O, clock, random source or environment access.
9. The UI never pre-fills a value and never persists a value.
10. The ratio is never labelled "conversion", "enzyme activity" or "tissue
    conversion" in any user-visible string.

## 5. UI state machine

| State | Trigger | Result panel |
|---|---|---|
| `EMPTY` | all three fields blank | no result, neutral prompt |
| `PARTIAL` | some but not all fields complete | remaining-field count, no result |
| `INVALID` | unparsable number, out-of-range number or invalid option | field errors, no result |
| `FULL` | valid input and guarded pipeline succeeds | ratio + NA markers + limitations + 12 boxes |
| `DEGRADED` | valid input but pipeline/schema/envelope guard fails | no substitute number, explicit degraded copy |

`DEGRADED` is proven by `components/tools/tool-060-5-alpha-conversion-calculator.degraded.test.tsx`,
which mocks `runDhtRatio` to fail. The component does not fall back to the engine,
to a cached value or to a plausible estimate.

Issue codes: `required`, `invalid_number`, `out_of_range`, `invalid_option`,
`schema_mismatch`. Every code has EN and AR copy.

## 6. Guarded data flow

```
raw UI string
  → parse + field guards + assay enum
  → DhtRatioInputSchema.safeParse (strict)
  → calculateDhtRatio (pure)
  → DhtRatioResultSchema.safeParse (strict)
  → toDescriptiveResult (adds NA literals)
  → DhtRatioDescriptiveResultSchema.safeParse (strict)
  → createToolOutput (registry identity, provenance, key findings, SEO links)
  → isToolOutput guard
  → ToolOutput<DhtRatioDescriptiveResult>
```

Failure at any guard returns `{ ok: false, error }` to the UI. The adapter throws
only when its legacy compatibility signature is used; the UI does not use that
throwing signature.

## 7. Component and shared-shell contract

- The component is a client component with local React state only.
- It reads locale and unit-system preferences from the shared preferences
  context; it does not write health data to that context.
- It renders one `<main>`, a heading, three labelled controls, a state section,
  a result panel, a limitations section and the 12 GENIUS boxes.
- It does not import an AI client, a database client, a router action or a
  storage helper.
- CSV export is an explicit button; the file is generated from the current
  in-memory input/result and downloaded by the browser.
- The site-wide AI explainer panel is shared shell, not 060 code. It receives no
  values from 060 automatically.

## 8. Explicit non-goals

- No in-vivo conversion fraction.
- No enzyme or tissue activity.
- No predicted DHT.
- No inhibitor effect, dose, cycle or protocol.
- No clinical classification, risk band, diagnosis, treatment or reference range.
- No efficacy, activity probability or confidence score.
- No history, account persistence, dashboard save or cross-session draft.
- No unit conversion.
- No AI-generated interpretation.

## 9. Verdict

The contract is narrow by design and enforced at four layers (field guards, input
schema, result schema, canonical envelope). The only numerical claim is the
arithmetic identity documented in the formula report.
