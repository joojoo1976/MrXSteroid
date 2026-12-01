# Tool 060 — Formula and Mathematics Report

- **Tool:** `mrx.tool.060-5-alpha-conversion-calculator`
- **Date:** 2026-11-29
- **Operation:** measured DHT-to-total-testosterone arithmetic ratio
- **Evidence level of the arithmetic:** E1 (deterministic source identity)
- **Evidence level of any clinical/conversion interpretation:** E0 (none claimed)

## 1. The only equation

```
dht_testosterone_ratio_pct = (dht_ng_dl / testosterone_ng_dl) × 100
```

Implementation: `lib/tools/engines/tool-060-5-alpha-conversion-calculator.ts:39–53`.

```ts
const rawRatio = (input.dht_ng_dl / input.testosterone_ng_dl) * PERCENT_SCALE;
dht_testosterone_ratio_pct: round2(rawRatio)
```

- `PERCENT_SCALE = 100`
- `round2(value) = Math.round(value * 100) / 100`
- Both inputs are finite positive numbers in ng/dL.
- The denominator cannot be zero because the validated minimum is 1 ng/dL.

## 2. Dimensional analysis

```
(ng/dL) / (ng/dL) = dimensionless
dimensionless × 100 = percent (%)
```

The result is a percentage ratio, not a mass, concentration or fraction of
administered testosterone. No unit conversion is performed or offered.

## 3. Domain and range

Input domain (enforced):

```
testosterone_ng_dl ∈ [1, 5000]
dht_ng_dl        ∈ [1, 1000]
```

The ratio is monotonic increasing in DHT and monotonic decreasing in
testosterone. The guarded domain maps onto:

| Extremum | Inputs | Ratio |
|---|---|---:|
| minimum | T = 5000, DHT = 1 | 0.02% |
| maximum | T = 1, DHT = 1000 | 100000% |
| example | T = 800, DHT = 80 | 10.00% |

These extrema are input-guard consequences. They are **not** reference limits,
healthy ranges or clinical thresholds.

## 4. Precision and rounding

- Inputs are parsed as decimal strings; no locale comma is accepted by the
  numeric parser unless it is a plain decimal point.
- The raw quotient is computed at IEEE-754 double precision.
- The displayed and stored result is rounded to two decimal places.
- `Math.round` is applied after multiplying by 100. For positive values this
  rounds a half toward the next integer; the sign is always positive within the
  guarded domain.
- The schema accepts only `[0.02, 100000]`, so a valid engine result cannot fall
  outside the guard-derived range.

Worked vectors:

| T (ng/dL) | DHT (ng/dL) | Exact ratio | Stored/displayed |
|---:|---:|---:|---:|
| 800 | 80 | 10 | 10.00% |
| 1000 | 25 | 2.5 | 2.50% |
| 600 | 60 | 10 | 10.00% |
| 5000 | 1 | 0.02 | 0.02% |
| 1 | 1000 | 100000 | 100000.00% |

## 5. Sensitivity (mathematical, not clinical)

For `r = 100 · D / T`:

```
∂r/∂D = 100 / T          percentage points per ng/dL of DHT
∂r/∂T = −100 · D / T²    percentage points per ng/dL of testosterone
```

At T = 800, DHT = 80:

- +1 ng/dL DHT changes the ratio by about +0.125 percentage points.
- +1 ng/dL testosterone changes the ratio by about −0.0125 percentage points.

This is local arithmetic sensitivity. It is not a biological dose-response,
not an uncertainty budget and not a basis for interpreting a change.

## 6. Assay comparability

The third input is a declaration, not a measurement:

| Declaration | Stored status | Effect on ratio |
|---|---|---|
| `same_lab_same_assay` | `ESTABLISHED` | none |
| `different_or_unknown` | `NOT_ESTABLISHED` | none |

The tool does not verify the declaration and does not apply an assay correction
factor. A ratio computed from two different assays may not be comparable; the
result panel states this without interpreting the number.

## 7. Why there is no conversion equation

The product name contains "conversion", but no approved model converts a serum
total-testosterone value alone into an in-vivo 5-alpha-reductase conversion
fraction. The following are therefore literals, not formulas:

- `conversion_fraction = NOT_AVAILABLE`
- `conversion_reason = NO_VALIDATED_IN_VIVO_CONVERSION_MODEL`
- `clinical_assessment = NOT_AVAILABLE`
- `clinical_assessment_reason = PENDING_D_C4_D_CLIN`

Scientific boundary sources used in R5:

1. Toscano V, Horton R. "Circulating dihydrotestosterone may not reflect
   peripheral formation." *Journal of Clinical Investigation*, 1987.
   PMID **3584464**. The title states the boundary directly: circulating DHT is
   not a direct readout of peripheral formation.
2. Swerdloff RS et al. "Dihydrotestosterone: Biochemistry, Physiology, and
   Clinical Implications of Elevated Blood Levels." PMC **PMC6459338**.
   Describes DHT as a paracrine hormone and cautions on interpretation of blood
   levels.

Neither source supplies a conversion equation, a population factor or an assay
correction. They support the negative conclusion, not a substitute model.

## 8. Uncertainty and data quality

No laboratory measurement uncertainty, analytic coefficient of variation,
reference-material traceability or assay-standardization data is supplied with
the inputs. Therefore:

- no confidence interval is calculated;
- no confidence score is emitted (`confidence: null`);
- no data-quality grade is asserted (`dataQuality: not_assessed`);
- no measurement-error propagation is claimed.

The output is a deterministic arithmetic description of the two entered numbers,
nothing more.

## 9. Limits of meaning

The ratio does not measure:

- 5-alpha-reductase enzyme amount or activity;
- tissue conversion or intracellular DHT;
- free or bioavailable hormone;
- receptor activation;
- inhibitor effect, suppression or recovery;
- hair loss, prostate disease or any clinical outcome;
- a dose, cycle, protocol or treatment target.

A serum DHT value is a circulating concentration influenced by production,
peripheral formation, clearance, assay and timing. A single ratio cannot
separate those contributions.

## 10. Verdict

**FORMULA VERIFIED AS ARITHMETIC — NOT AS CONVERSION.** The equation is
dimensionally consistent, deterministic, bounded and tested. No conversion or
clinical equation exists in the codebase, and none is implied by the result
labels.
