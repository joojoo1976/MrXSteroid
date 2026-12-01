# Tool 060 — Engine Report

- **File:** `lib/tools/engines/tool-060-5-alpha-conversion-calculator.ts`
- **SHA-256 (final):** `38E61CE53D50EF45C04A4E99ED87DE1C6DF78AF8108D041856EFC016ECEEF6D0`
- **Lines:** 54
- **Tests:** `lib/tools/engines/tool-060-5-alpha-conversion-calculator.test.ts`, 5 cases
- **Purity:** no I/O, no clock, no randomness, no environment access

## 1. Public surface

```ts
type AssayComparability = 'same_lab_same_assay' | 'different_or_unknown';

interface DhtRatioInput {
  testosterone_ng_dl: number;
  dht_ng_dl: number;
  assay_comparability: AssayComparability;
}

interface DhtRatioResult {
  testosterone_ng_dl: number;
  dht_ng_dl: number;
  assay_comparability: AssayComparability;
  dht_testosterone_ratio_pct: number;
  comparability_status: 'ESTABLISHED' | 'NOT_ESTABLISHED';
  ratio_definition: 'measured-dht-over-testosterone-v1';
  formula_id: 'ratio-arithmetic-v1';
  constants_id: 'percent-scale-100';
  claims_suppressed: 9;
}

const PERCENT_SCALE = 100;
function calculateDhtRatio(input: DhtRatioInput): DhtRatioResult;
```

There is one exported calculation and one exported constant. There is no
mutable module state.

## 2. Behaviour

1. Divide `dht_ng_dl` by `testosterone_ng_dl`.
2. Multiply by 100.
3. Round to two decimals.
4. Echo both measured values and the assay declaration.
5. Map `same_lab_same_assay` to `ESTABLISHED`; map the other allowed value to
   `NOT_ESTABLISHED`.
6. Set the three identity literals and `claims_suppressed = 9`.

No branch produces a conversion estimate, band, score, confidence or dose.
The assay branch affects only the comparability label; it cannot change the
ratio.

## 3. Determinism

For the same input object the output is byte-for-byte stable, excluding object
identity. The engine contains no `Date`, `Math.random`, `fetch`, `process`,
filesystem, database or UI import. Determinism is asserted by a repeated-call
test and by the pipeline test.

## 4. Boundary handling

The engine itself assumes validated inputs. The schema and contract enforce:

- T in `[1, 5000]`, DHT in `[1, 1000]`;
- finite numbers only;
- enum-only assay declaration;
- no extra keys.

The engine's minimum positive T = 1 avoids division by zero. If an unvalidated
zero were passed directly, JavaScript would produce `Infinity`, which the strict
result schema would reject in the pipeline. The UI never reaches that path
because the contract marks zero as `out_of_range`.

## 5. Evidence

| Test | What it proves |
|---|---|
| 800 / 80 → 10 | canonical arithmetic |
| 1000 / 25 → 2.5 | decimal rounding |
| assay status mapping | declaration changes label only |
| same input twice | determinism |
| result has no clinical/conversion field | scope boundary |

The adapter batch test additionally proves the engine is wrapped with registry
identity and that the descriptive result carries
`conversion_fraction = NOT_AVAILABLE` and provenance unit `%`.

## 6. Non-findings

- No source comments claim a conversion model.
- No hidden fixed factor.
- No 30/85 threshold.
- No inhibitor factor.
- No confidence value.
- No reference range.
- No synthetic timestamp.

## 7. Verdict

**ENGINE PASS (E3-local).** The engine implements exactly one bounded arithmetic
identity. It is not evidence of conversion, enzyme activity or clinical validity.
