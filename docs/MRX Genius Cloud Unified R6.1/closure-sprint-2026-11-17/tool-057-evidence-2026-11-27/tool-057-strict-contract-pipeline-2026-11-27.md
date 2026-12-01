# Tool 057 — Strict Contract and Guarded Pipeline Report (R3)

## 1. Layer map

| Layer | File | Responsibility | Failure mode |
| --- | --- | --- | --- |
| L1 input contract | `lib/tools/schemas/tool-057-free-testosterone-manager.ts` | `FreeTestosteroneInputSchema` = strict object, three finite bounded numbers | `safeParse` failure, no coercion |
| L2 validated input | `lib/tools/r6/tool-057-free-testosterone-manager-pipeline.ts` | `createToolSchema(...).tryParse(rawInput)` | returns `{ ok: false }` |
| L3 pure engine | `lib/tools/engines/tool-057-free-testosterone-manager.ts` | published equation + domain guard | `FreeTestosteroneDomainError` naming the field |
| L4 result contract | schema | `FreeTestosteroneResultSchema` (strict, 13 fields, literal formula/constants ids) | `safeParse` failure |
| L5 descriptive contract | schema | adds `unit`, `clinical_assessment: 'NOT_AVAILABLE'`, `clinical_assessment_reason: 'PENDING_D_C4_D_CLIN'`, `status_classification: 'NOT_AVAILABLE'`, `reference_range: null` | `safeParse` failure |
| L6 envelope | `lib/tools/contracts` via pipeline | `createToolOutput` + `isToolOutput` guard | `{ ok: false }` |
| L7 adapter | `lib/tools/adapters/tool-057-free-testosterone-manager.ts` | re-export only; no envelope construction | compile-time |

## 2. Strictness evidence

| Attack | Result | Test |
| --- | --- | --- |
| missing `albumin_g_dl` | rejected | `rejects a missing field, an unknown field and a numeric string` |
| extra `free_t_pg_ml` | rejected | same + `keeps the strict input schema intolerant of unknown keys and numeric strings` |
| `"500"` string | rejected | same |
| `NaN`, `±Infinity` | rejected | `rejects non-finite and out-of-range values` |
| `0`, `9`, `3001`, `4`, `7` | rejected | same |
| prototype-polluted `__proto__` key | rejected, no pollution | `rejects a prototype-polluted payload without polluting Object.prototype` |
| `null` / `undefined` payload | rejected | pipeline test |

The schema contains **no** `z.any()`, `z.unknown()`, `.passthrough()` or `.catch()`; this is asserted against the source text in `lib/tools/r6/tool-057-negative-coverage.test.ts`.

## 3. Result contract guarantees

`FreeTestosteroneDescriptiveResultSchema` makes the clinical stance **unrepresentable** rather than merely absent:

```ts
clinical_assessment: z.literal('NOT_AVAILABLE'),
clinical_assessment_reason: z.literal('PENDING_D_C4_D_CLIN'),
status_classification: z.literal('NOT_AVAILABLE'),
reference_range: z.null(),
unit: z.literal('pg/mL'),
```

Consequences proven by tests:
- `result` has no `band`, `warnings`, `confidence` or `referenceRange`;
- `reference_range` is `null` and `status_classification` is `NOT_AVAILABLE`;
- `provenance.confidence` is `null`, `provenance.dataQuality` is `not_assessed`, and `measurementMethod` states *not a laboratory measurement*;
- the only `important` key finding is `CLINICAL_ASSESSMENT = NOT_AVAILABLE`.

## 4. Envelope provenance

| Field | Value | Rationale |
| --- | --- | --- |
| `source` | `manual` | three hand-entered laboratory values |
| `recordedAt` / `calculatedAt` | caller-injected ISO strings | no hidden clock in the engine/pipeline |
| `timezone` | caller-injected, default `UTC` | no environment guess |
| `unit` | `pg/mL` | display unit of the free-T estimate |
| `measurementMethod` | calculated equilibrium-binding estimate | no implied lab measurement |
| `confidence` | `null` | no calibrated model exists |
| `dataQuality` | `not_assessed` | no quality model exists |
| `referenceRange` | absent | no approved range |

## 5. Pipeline entry points

```ts
freeTestosteroneInputSchema            // guarded input schema
toDescriptiveResult(engineResult)      // pure mapping, no recomputation
buildFreeTestosteroneOutput(engineResult, options)
calculateFreeTestosteroneOutput(input, options)
runFreeTestosterone(rawInput, options) // full guarded chain
```

`runFreeTestosterone` returns `{ ok: true, output }` or `{ ok: false, error }`; it never throws on malformed input and never returns a partially-built envelope. The UI maps `ok: false` to the `DEGRADED` state with an alert and renders **no number**.

## 6. UI responsibilities

- The component never calls the engine directly; it calls `runFreeTestosterone` only.
- The component performs no free-T arithmetic and no rounding; it renders `free_t_pg_ml_display` / `free_t_pct_display`.
- The only arithmetic in the UI is the what-if **difference** between two engine outputs.
- Numbers are rendered in `dir="ltr"` spans inside the RTL surface so the digits and units stay readable.

## 7. Persistence

There is no write path: no `localStorage`, `sessionStorage`, `indexedDB`, cookie, fetch, auto-save, draft restore or dashboard commit. `data-r6-persistence="none"` is present on the tool section and the GENIUS section. The test spies on `Storage.prototype.setItem/getItem` and asserts zero calls.

## 8. Verdict

**R3 = PASS (E3).** Strict at both ends, guarded in the middle, no invented value can enter or leave, and the clinical gap is encoded as a validated literal.
